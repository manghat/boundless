/**
 * The learner's whole record, as one JSON file they can keep ("Your record is
 * yours"). `loadRecordRows` reads every learner-scoped row by learner id;
 * `assembleRecord` shapes them (pure). Left out on purpose: what Broadly's AI
 * calls cost, the prompts behind them, and anything about other learners.
 */
import { asc, eq } from "drizzle-orm";
import {
  conceptNutshells,
  factDueDates,
  factEvidence,
  learnerConcepts,
  learnerContext,
  learnerFacts,
  learningEvents,
  outcomeStatements,
  outcomes,
  practiceSessions,
  progressStates,
  resources,
  untangles,
  user,
} from "@/lib/db/schema";
import type { MapDb } from "./learner-map-store";

export const RECORD_FORMAT_VERSION = 1;

type At = Date | string;
const iso = (d: At | null | undefined) => (d == null ? null : typeof d === "string" ? d : d.toISOString());

export type RecordRows = {
  learner: { name: string; email: string; isAnonymous: boolean; createdAt: At } | null;
  outcomes: { id: string; label: string; purpose: unknown; status: string; statementId: string | null; createdAt: At; updatedAt: At }[];
  statements: { id: string; outcomeId: string; version: number; capability: string; shownBy: string; kind: string; createdAt: At }[];
  concepts: { id: string; key: string; label: string; definition: string | null; createdAt: At }[];
  facts: { id: string; conceptId: string; statement: string; createdAt: At }[];
  evidence: {
    id: string;
    factId: string;
    outcomeId: string | null;
    mode: string;
    verdict: string;
    gut: string | null;
    pickedOption: string | null;
    wrongIdea: string | null;
    misconception: string | null;
    cameToMindUnprompted: boolean;
    createdAt: At;
  }[];
  dueDates: { factId: string; round: number; dueAt: At }[];
  progress: { conceptId: string; state: string; outcomeId: string | null; heldUp: unknown; updatedAt: At }[];
  nutshells: { conceptId: string; text: string; removedAt: At | null; updatedAt: At }[];
  context: { text: string; updatedAt: At } | null;
  resources: { title: string; url: string; author: string | null; createdAt: At }[];
  untangles: { id: string; outcomeId: string; status: string; state: unknown; createdAt: At; lastActivityAt: At }[];
  practice: { id: string; outcomeId: string | null; status: string; state: unknown; createdAt: At; lastActivityAt: At }[];
  events: { type: string; outcomeId: string | null; payload: unknown; createdAt: At }[];
};

const ABOUT = {
  learner: "Who this record belongs to.",
  outcomes: "What you set out to be able to do, in your words, with each version of the statement and why it mattered to you.",
  concepts: "The ideas on your Learning Map.",
  facts: "The true statements under each idea, how your latest answer on each went, and when each comes back for practice.",
  progress: "Where you stand on each idea: engaged, demonstrated, and whether it held up later.",
  evidence: "Every answer you gave on a Fact, oldest first: what you picked and how it was judged.",
  nutshells: "Your own one-sentence definitions of ideas.",
  context: "What you told Broadly about yourself.",
  resources: "The videos and pages you brought.",
  untangles: "Your Untangles: the route of ideas, and your hunches and answers at each step.",
  practice: "Your practice sessions: the problems set and how you answered.",
  events: "A log of what happened while you learned.",
};

/** Keys that never leave Broadly: AI spend, model prompts, and server-side internals. */
const DROPPED = /cost|prompt|usage|token|model|planted|embedding/i;

/** A deep copy without any key `DROPPED` matches. */
export function scrub(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(scrub);
  if (value && typeof value === "object" && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([k]) => !DROPPED.test(k))
        .map(([k, v]) => [k, scrub(v)]),
    );
  }
  return value instanceof Date ? value.toISOString() : value;
}

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown): string | null => (typeof v === "string" ? v : null);

/** An Untangle as the learner lived it: the route's stops and, per step, their hunch and answer. */
function untangleOf(u: RecordRows["untangles"][number]) {
  const state = obj(u.state);
  const route = obj(arr(state.routes).at(-1));
  const stops = arr(route.stops).map((s) => ({ key: str(obj(s).key), label: str(obj(s).label) }));
  const label = new Map(stops.map((s) => [s.key, s.label]));
  return {
    outcomeId: u.outcomeId,
    outcomeLabel: str(state.outcomeLabel),
    status: u.status,
    startedAt: iso(u.createdAt),
    lastActivityAt: iso(u.lastActivityAt),
    route: stops.map((s) => s.label),
    steps: arr(state.steps).map((raw) => {
      const step = obj(raw);
      const check = obj(step.check);
      return {
        stop: label.get(str(step.stopKey)) ?? str(step.stopKey),
        hunch: str(obj(step.hunch).answer),
        answer: check.dontKnow ? "I don't know" : str(check.answer),
        thinking: str(check.thinking),
        verdict: str(obj(step.judgement).verdict),
      };
    }),
  };
}

/** A Practice Session: each problem set and the learner's answer. */
function practiceOf(p: RecordRows["practice"][number]) {
  const state = obj(p.state);
  return {
    outcomeId: p.outcomeId,
    outcomeLabel: str(state.outcomeLabel),
    status: p.status,
    startedAt: iso(p.createdAt),
    lastActivityAt: iso(p.lastActivityAt),
    problems: arr(state.items).map((raw) => {
      const item = obj(raw);
      const answer = obj(item.answer);
      return {
        mode: str(item.mode),
        question: str(obj(item.problem).question),
        answer: answer.dontKnow ? "I don't know" : str(answer.answer),
        thinking: str(answer.thinking),
        verdict: str(obj(item.judgement).verdict),
      };
    }),
  };
}

/** The whole record, ready to serialise. Pure: same rows, same file. */
export function assembleRecord(rows: RecordRows, exportedAt: Date) {
  const concepts = new Map(rows.concepts.map((c) => [c.id, c]));
  const due = new Map(rows.dueDates.map((d) => [d.factId, d]));
  const evidence = [...rows.evidence].sort((a, b) => iso(a.createdAt)!.localeCompare(iso(b.createdAt)!));
  const latest = new Map(evidence.map((e) => [e.factId, e]));
  const statements = new Map<string, RecordRows["statements"]>();
  for (const s of rows.statements) statements.set(s.outcomeId, [...(statements.get(s.outcomeId) ?? []), s]);
  const conceptLabel = (id: string) => concepts.get(id)?.label ?? null;

  const record = {
    about: { format: "broadly-record", version: RECORD_FORMAT_VERSION, exportedAt: exportedAt.toISOString(), sections: ABOUT },
    learner: rows.learner && { name: rows.learner.name, email: rows.learner.isAnonymous ? null : rows.learner.email, guest: rows.learner.isAnonymous, joinedAt: iso(rows.learner.createdAt) },
    outcomes: rows.outcomes.map((o) => ({
      id: o.id,
      label: o.label,
      purpose: o.purpose ?? null,
      status: o.status,
      createdAt: iso(o.createdAt),
      updatedAt: iso(o.updatedAt),
      statements: [...(statements.get(o.id) ?? [])]
        .sort((a, b) => a.version - b.version)
        .map((s) => ({ version: s.version, capability: s.capability, shownBy: s.shownBy, kind: s.kind, current: s.id === o.statementId, createdAt: iso(s.createdAt) })),
    })),
    concepts: rows.concepts.map((c) => ({ id: c.id, label: c.label, definition: c.definition, createdAt: iso(c.createdAt) })),
    facts: rows.facts.map((f) => {
      const last = latest.get(f.id);
      const d = due.get(f.id);
      return {
        id: f.id,
        concept: conceptLabel(f.conceptId),
        conceptId: f.conceptId,
        statement: f.statement,
        latest: last ? { verdict: last.verdict, at: iso(last.createdAt) } : null,
        nextDue: d ? { round: d.round, dueAt: iso(d.dueAt) } : null,
      };
    }),
    progress: rows.progress.map((p) => ({ concept: conceptLabel(p.conceptId), conceptId: p.conceptId, state: p.state, outcomeId: p.outcomeId, heldUp: p.heldUp ?? null, updatedAt: iso(p.updatedAt) })),
    evidence: evidence.map((e) => ({
      factId: e.factId,
      outcomeId: e.outcomeId,
      mode: e.mode,
      verdict: e.verdict,
      gut: e.gut,
      picked: e.pickedOption,
      wrongIdea: e.wrongIdea ?? e.misconception,
      cameToMindUnprompted: e.cameToMindUnprompted,
      at: iso(e.createdAt),
    })),
    nutshells: rows.nutshells.map((n) => ({ concept: conceptLabel(n.conceptId), conceptId: n.conceptId, text: n.text, removed: n.removedAt != null, updatedAt: iso(n.updatedAt) })),
    context: rows.context && { text: rows.context.text, updatedAt: iso(rows.context.updatedAt) },
    resources: rows.resources.map((r) => ({ title: r.title, url: r.url, author: r.author, addedAt: iso(r.createdAt) })),
    untangles: rows.untangles.map(untangleOf),
    practice: rows.practice.map(practiceOf),
    events: rows.events.map((e) => ({ type: e.type, outcomeId: e.outcomeId, payload: e.payload ?? {}, at: iso(e.createdAt) })),
  };
  return scrub(record) as typeof record;
}

/** The file's name for a download on `at`: broadly-record-YYYY-MM-DD.json. */
export const recordFilename = (at: Date) => `broadly-record-${at.toISOString().slice(0, 10)}.json`;

/** Every row of the learner's record, by learner id. */
export async function loadRecordRows(db: MapDb, learnerId: string): Promise<RecordRows> {
  const [who, outs, stmts, concepts, facts, evidence, dueDates, progress, nutshells, context, res, unts, practice, events] = await Promise.all([
    db.select({ name: user.name, email: user.email, isAnonymous: user.isAnonymous, createdAt: user.createdAt }).from(user).where(eq(user.id, learnerId)),
    db
      .select({ id: outcomes.id, label: outcomes.label, purpose: outcomes.purpose, status: outcomes.status, statementId: outcomes.statementId, createdAt: outcomes.createdAt, updatedAt: outcomes.updatedAt })
      .from(outcomes)
      .where(eq(outcomes.learnerId, learnerId))
      .orderBy(asc(outcomes.createdAt)),
    db
      .select({
        id: outcomeStatements.id,
        outcomeId: outcomeStatements.outcomeId,
        version: outcomeStatements.version,
        capability: outcomeStatements.capability,
        shownBy: outcomeStatements.shownBy,
        kind: outcomeStatements.kind,
        createdAt: outcomeStatements.createdAt,
      })
      .from(outcomeStatements)
      .innerJoin(outcomes, eq(outcomes.id, outcomeStatements.outcomeId))
      .where(eq(outcomes.learnerId, learnerId)),
    db
      .select({ id: learnerConcepts.id, key: learnerConcepts.key, label: learnerConcepts.label, definition: learnerConcepts.definition, createdAt: learnerConcepts.createdAt })
      .from(learnerConcepts)
      .where(eq(learnerConcepts.learnerId, learnerId))
      .orderBy(asc(learnerConcepts.createdAt)),
    db
      .select({ id: learnerFacts.id, conceptId: learnerFacts.conceptId, statement: learnerFacts.statement, createdAt: learnerFacts.createdAt })
      .from(learnerFacts)
      .where(eq(learnerFacts.learnerId, learnerId))
      .orderBy(asc(learnerFacts.createdAt)),
    db
      .select({
        id: factEvidence.id,
        factId: factEvidence.factId,
        outcomeId: factEvidence.outcomeId,
        mode: factEvidence.mode,
        verdict: factEvidence.verdict,
        gut: factEvidence.gut,
        pickedOption: factEvidence.pickedOption,
        wrongIdea: factEvidence.wrongIdea,
        misconception: factEvidence.misconception,
        cameToMindUnprompted: factEvidence.cameToMindUnprompted,
        createdAt: factEvidence.createdAt,
      })
      .from(factEvidence)
      .where(eq(factEvidence.learnerId, learnerId)),
    db.select({ factId: factDueDates.factId, round: factDueDates.round, dueAt: factDueDates.dueAt }).from(factDueDates).where(eq(factDueDates.learnerId, learnerId)),
    db
      .select({ conceptId: progressStates.conceptId, state: progressStates.state, outcomeId: progressStates.outcomeId, heldUp: progressStates.heldUp, updatedAt: progressStates.updatedAt })
      .from(progressStates)
      .where(eq(progressStates.learnerId, learnerId)),
    db
      .select({ conceptId: conceptNutshells.conceptId, text: conceptNutshells.text, removedAt: conceptNutshells.removedAt, updatedAt: conceptNutshells.updatedAt })
      .from(conceptNutshells)
      .where(eq(conceptNutshells.learnerId, learnerId)),
    db.select({ text: learnerContext.text, updatedAt: learnerContext.updatedAt }).from(learnerContext).where(eq(learnerContext.learnerId, learnerId)),
    db
      .select({ title: resources.title, url: resources.url, author: resources.author, createdAt: resources.createdAt })
      .from(resources)
      .where(eq(resources.learnerId, learnerId))
      .orderBy(asc(resources.createdAt)),
    db
      .select({ id: untangles.id, outcomeId: untangles.outcomeId, status: untangles.status, state: untangles.state, createdAt: untangles.createdAt, lastActivityAt: untangles.lastActivityAt })
      .from(untangles)
      .where(eq(untangles.learnerId, learnerId))
      .orderBy(asc(untangles.createdAt)),
    db
      .select({
        id: practiceSessions.id,
        outcomeId: practiceSessions.outcomeId,
        status: practiceSessions.status,
        state: practiceSessions.state,
        createdAt: practiceSessions.createdAt,
        lastActivityAt: practiceSessions.lastActivityAt,
      })
      .from(practiceSessions)
      .where(eq(practiceSessions.learnerId, learnerId))
      .orderBy(asc(practiceSessions.createdAt)),
    db
      .select({ type: learningEvents.type, outcomeId: learningEvents.outcomeId, payload: learningEvents.payload, createdAt: learningEvents.createdAt })
      .from(learningEvents)
      .where(eq(learningEvents.learnerId, learnerId))
      .orderBy(asc(learningEvents.createdAt)),
  ]);
  return {
    learner: who[0] ?? null,
    outcomes: outs,
    statements: stmts,
    concepts,
    facts,
    evidence,
    dueDates,
    progress,
    nutshells,
    context: context[0] ?? null,
    resources: res,
    untangles: unts,
    practice,
    events,
  };
}

/** Deletes the learner's user row; every learner table, session and account cascades from it. One statement. */
export async function deleteLearnerRecord(db: MapDb, learnerId: string) {
  await db.delete(user).where(eq(user.id, learnerId));
}
