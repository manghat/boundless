/**
 * Stores what a Practice Session produced (evidence per Fact, and the engine's
 * next state), and loads what choosing its Facts needs. Takes the database
 * handle (or a transaction) so the route stores one step atomically.
 */
import { and, asc, eq, sql } from "drizzle-orm";
import { factChains, factEvidence, learnerFacts, practiceSessions, watchedMarks } from "@/lib/db/schema";
import { notSamePairs } from "./same-idea";
import { loadIdentityState } from "./same-idea-store";
import { newId } from "@/lib/id";
import { carryAdditions } from "./learner-context";
import type { MapDb } from "./learner-map-store";
import type { PracticeFactRecord, PracticeWatchedMark } from "./learner-map-practice";
import type { PracticeState, PracticeStore } from "./practice";
import type { BarEvidence, ConversationAnswer } from "./demonstrated";
import { practiceState } from "./schemas";

/**
 * Evidence that is an answer: every row but Move on anyway's (and a Fact the
 * Untangle left behind with no check), which only marks a Fact shaky. Every
 * reader that counts answers filters with this; only the learner model reads
 * moved-on rows, as shaky.
 */
export const isAnswer = eq(factEvidence.movedOn, false);

export async function storePracticeWrites(db: MapDb, learnerId: string, state: PracticeState, stores: PracticeStore[]) {
  for (const { evidence: e } of stores) {
    await db.insert(factEvidence).values({
      id: newId("fev"),
      learnerId,
      factId: e.factId,
      outcomeId: e.outcomeId,
      sessionId: state.id,
      mode: e.mode,
      verdict: e.verdict,
      gut: e.gut,
      hintRung: e.hintRung,
      recent: e.recent,
      cameToMindUnprompted: e.cameToMindUnprompted,
      coldStart: e.coldStart,
      misconception: e.misconception,
    });
  }
}

/** A stored session's state, checked against the contract. Older rows lack the later, optional fields and still load. */
export function readPracticeState(json: unknown): PracticeState {
  return practiceState.parse(json);
}

/** A practice_sessions row with its state read through `readPracticeState`. */
export function readPracticeRow<R extends { state: unknown }>(row: R): R & { state: PracticeState } {
  return { ...row, state: readPracticeState(row.state) };
}

/** Save the engine's next state if nobody moved the session since it was read. Returns whether it saved. */
export async function savePracticeState(db: MapDb, learnerId: string, row: { id: string; rev: number }, next: PracticeState): Promise<boolean> {
  let state = next;
  // A Learner Context addition settled since this state was read is carried over, never lost.
  if (next.items.some((i) => i.judgement?.contextAddition)) {
    const [locked] = await db
      .select({ state: practiceSessions.state })
      .from(practiceSessions)
      .where(and(eq(practiceSessions.id, row.id), eq(practiceSessions.learnerId, learnerId), eq(practiceSessions.rev, row.rev)))
      .for("update");
    if (!locked) return false;
    state = { ...next, items: carryAdditions(readPracticeState(locked.state).items, next.items) };
  }
  const saved = await db
    .update(practiceSessions)
    .set({ state, status: state.status, rev: sql`${practiceSessions.rev} + 1`, lastActivityAt: new Date(), updatedAt: new Date() })
    .where(and(eq(practiceSessions.id, row.id), eq(practiceSessions.learnerId, learnerId), eq(practiceSessions.rev, row.rev)))
    .returning({ id: practiceSessions.id });
  return saved.length > 0;
}

/**
 * Every Fact, watched mark, evidence entry (oldest first) and reasoning chain
 * of the learner, and the concept pairs they said are Not the same: what
 * `practiceEligible`, `pickFacts` and `practiceModes` read.
 */
export async function loadPracticeCandidates(db: MapDb, learnerId: string) {
  const [facts, marks, evidence, chains, identity] = await Promise.all([
    db
      .select({ id: learnerFacts.id, conceptId: learnerFacts.conceptId, statement: learnerFacts.statement, source: learnerFacts.source, createdAt: learnerFacts.createdAt })
      .from(learnerFacts)
      .where(eq(learnerFacts.learnerId, learnerId)),
    db
      .select({ resourceId: watchedMarks.resourceId, segmentIndex: watchedMarks.segmentIndex, watchedAt: watchedMarks.watchedAt })
      .from(watchedMarks)
      .where(eq(watchedMarks.learnerId, learnerId)),
    db
      .select({ factId: factEvidence.factId, mode: factEvidence.mode, verdict: factEvidence.verdict, cameToMindUnprompted: factEvidence.cameToMindUnprompted, at: factEvidence.createdAt })
      .from(factEvidence)
      // Edge Finding answers locate the edge; they don't move a Fact through the practice modes.
      .where(and(eq(factEvidence.learnerId, learnerId), eq(factEvidence.diagnostic, false), isAnswer))
      .orderBy(asc(factEvidence.createdAt), asc(factEvidence.id)),
    db
      .select({ premiseFactIds: factChains.premiseFactIds, conclusionFactId: factChains.conclusionFactId })
      .from(factChains)
      .where(eq(factChains.learnerId, learnerId))
      .orderBy(asc(factChains.createdAt), asc(factChains.id)),
    loadIdentityState(db, learnerId),
  ]);
  return {
    facts: facts as PracticeFactRecord[],
    marks: marks as PracticeWatchedMark[],
    evidence,
    chains,
    notSame: notSamePairs(identity.judgements),
  };
}

/** Every answer the learner has given, with its Fact's concept: what the Demonstrated bar reads. */
export async function loadBarEvidence(db: MapDb, learnerId: string): Promise<(BarEvidence & { conceptId: string })[]> {
  const rows = await db
    .select({
      factId: factEvidence.factId,
      conceptId: learnerFacts.conceptId,
      mode: factEvidence.mode,
      verdict: factEvidence.verdict,
      gut: factEvidence.gut,
      hintRung: factEvidence.hintRung,
      recent: factEvidence.recent,
      misconception: factEvidence.misconception,
      sessionId: factEvidence.sessionId,
      at: factEvidence.createdAt,
      diagnostic: factEvidence.diagnostic,
    })
    .from(factEvidence)
    .innerJoin(learnerFacts, eq(learnerFacts.id, factEvidence.factId))
    .where(and(eq(factEvidence.learnerId, learnerId), isAnswer));
  return rows.map((r) => ({ ...r, at: r.at.toISOString() }));
}

/** An Evidence Conversation's answers per Fact (see `conversationEvidence`), stored like any other evidence. */
export async function storeConversationEvidence(db: MapDb, learnerId: string, input: { outcomeId: string; evidenceId: string; answers: ConversationAnswer[] }) {
  if (!input.answers.length) return;
  await db.insert(factEvidence).values(
    input.answers.map((a) => ({ id: newId("fev"), learnerId, outcomeId: input.outcomeId, sessionId: input.evidenceId, ...a, cameToMindUnprompted: false })),
  );
}
