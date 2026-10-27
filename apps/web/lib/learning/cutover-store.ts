/**
 * Runs the cutover transform against a database: for each learner, load the
 * old records and what the new ones already hold, transform, store. Old
 * columns and tables are only read.
 *
 * `runCutover` checks its own work inside the same transaction: counts, that
 * every concept a learner's ledger holds has a held Progress State, and that
 * the old columns are byte-for-byte what they were. A dry run rolls it all
 * back. Takes the database handle so the caller chooses which database.
 */
import { and, eq, inArray, sql } from "drizzle-orm";
import {
  attachments,
  conceptLedger,
  factDueDates,
  followUps,
  learnerConcepts,
  learnerFacts,
  learningEvents,
  outcomeConcepts,
  outcomes,
  progressStates,
  resources,
  user,
  watchedMarks,
} from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { cutoverLearner, watchedKey, type CutoverExisting, type CutoverWrite, type LegacyLearner } from "./cutover";
import { storeLearnerMapWrite, type MapDb } from "./learner-map-store";

const iso = (d: Date) => d.toISOString();

export async function loadLegacy(db: MapDb, learnerId: string): Promise<LegacyLearner> {
  const res = await db.select().from(resources).where(eq(resources.learnerId, learnerId)).orderBy(resources.createdAt, resources.id);
  const outs = await db.select().from(outcomes).where(eq(outcomes.learnerId, learnerId)).orderBy(outcomes.createdAt, outcomes.id);
  const outcomeIds = outs.map((o) => o.id);
  const atts = outcomeIds.length ? await db.select().from(attachments).where(inArray(attachments.outcomeId, outcomeIds)).orderBy(attachments.createdAt, attachments.id) : [];
  const ledger = await db.select().from(conceptLedger).where(eq(conceptLedger.learnerId, learnerId)).orderBy(conceptLedger.createdAt, conceptLedger.id);
  const fups = await db.select().from(followUps).where(eq(followUps.learnerId, learnerId)).orderBy(followUps.createdAt, followUps.id);
  return {
    resources: res.map((r) => ({ id: r.id, externalId: r.externalId, understanding: r.understanding })),
    outcomes: outs.map((o) => ({ id: o.id, label: o.label, nodes: o.mapNodes, progress: o.progress, updatedAt: iso(o.updatedAt) })),
    attachments: atts.map((a) => ({ id: a.id, outcomeId: a.outcomeId, resourceId: a.resourceId, coverage: a.coverage, updatedAt: iso(a.updatedAt) })),
    ledger: ledger.map((e) => ({ conceptId: e.conceptId, label: e.label, state: e.state, evidenceIds: e.evidenceIds, outcomeId: e.outcomeId, reachedAt: iso(e.reachedAt) })),
    followUps: fups.map((f) => ({ id: f.id, outcomeId: f.outcomeId, nodeId: f.nodeId, round: f.round, dueAt: iso(f.dueAt), status: f.status })),
  };
}

export async function loadExisting(db: MapDb, learnerId: string): Promise<CutoverExisting> {
  const concepts = await db.select().from(learnerConcepts).where(eq(learnerConcepts.learnerId, learnerId));
  const conceptIds = concepts.map((c) => c.id);
  const links = conceptIds.length ? await db.select().from(outcomeConcepts).where(inArray(outcomeConcepts.conceptId, conceptIds)) : [];
  const progress = await db.select({ conceptId: progressStates.conceptId }).from(progressStates).where(eq(progressStates.learnerId, learnerId));
  const watched = await db.select().from(watchedMarks).where(eq(watchedMarks.learnerId, learnerId));
  const facts = await db.select({ id: learnerFacts.id, key: learnerFacts.key }).from(learnerFacts).where(eq(learnerFacts.learnerId, learnerId));
  const due = await db.select({ factId: factDueDates.factId }).from(factDueDates).where(eq(factDueDates.learnerId, learnerId));
  const kept = await db
    .select({ outcomeId: learningEvents.outcomeId })
    .from(learningEvents)
    .where(and(eq(learningEvents.learnerId, learnerId), eq(learningEvents.type, "GoalProgressKept")));
  return {
    map: {
      concepts: concepts.map((c) => ({ id: c.id, key: c.key, label: c.label, definition: c.definition, source: c.source })),
      edges: [],
      links: links.map((l) => ({ id: l.id, outcomeId: l.outcomeId, conceptId: l.conceptId, role: l.role, coverage: l.coverage, wording: l.wording, bloom: l.bloom, attachmentId: l.attachmentId })),
    },
    progressConceptIds: progress.map((p) => p.conceptId),
    goalHistoryOutcomeIds: kept.flatMap((k) => (k.outcomeId ? [k.outcomeId] : [])),
    watchedKeys: watched.map(watchedKey),
    factIdsByKey: Object.fromEntries(facts.map((f) => [f.key, f.id])),
    dueFactIds: due.map((d) => d.factId),
  };
}

export async function storeCutover(db: MapDb, learnerId: string, write: CutoverWrite) {
  const id = await storeLearnerMapWrite(db, learnerId, write.map);
  if (write.facts.length) {
    await db
      .insert(learnerFacts)
      .values(write.facts.map((f) => ({ id: f.id, learnerId, conceptId: id(f.conceptId), key: f.key, statement: f.statement, source: f.source })))
      .onConflictDoNothing({ target: [learnerFacts.learnerId, learnerFacts.key] });
  }
  if (write.progress.length) {
    await db
      .insert(progressStates)
      .values(write.progress.map((p) => ({ id: p.id, learnerId, conceptId: id(p.conceptId), state: p.state, evidenceIds: p.evidenceIds, outcomeId: p.outcomeId })))
      .onConflictDoNothing({ target: [progressStates.learnerId, progressStates.conceptId] });
  }
  if (write.watched.length) {
    await db
      .insert(watchedMarks)
      .values(write.watched.map((m) => ({ id: m.id, learnerId, conceptId: id(m.conceptId), resourceId: m.resourceId, segmentIndex: m.segmentIndex, watchedAt: new Date(m.watchedAt) })))
      .onConflictDoNothing();
  }
  if (write.dueDates.length) {
    await db
      .insert(factDueDates)
      .values(write.dueDates.map((d) => ({ id: d.id, learnerId, factId: d.factId, round: d.round, dueAt: new Date(d.dueAt), source: d.source })))
      .onConflictDoNothing({ target: [factDueDates.learnerId, factDueDates.factId] });
  }
  if (write.goalHistory.length) {
    await db.insert(learningEvents).values(write.goalHistory.map((g) => ({ id: newId("evt"), learnerId, outcomeId: g.outcomeId, type: "GoalProgressKept", payload: g })));
  }
}

export type CutoverCounts = { concepts: number; edges: number; links: number; facts: number; progress: number; watched: number; dueDates: number; goalHistory: number };

export type CutoverReport = {
  learners: number;
  written: CutoverCounts;
  /** Learner-wide record totals once the run is stored. */
  totals: CutoverCounts;
  /** Concepts the old ledger held, and those still held (engaged or demonstrated) on the new map. */
  held: { ledger: number; survived: number; missing: { learnerId: string; conceptId: string }[] };
  oldColumnsUntouched: boolean;
};

const zero = (): CutoverCounts => ({ concepts: 0, edges: 0, links: 0, facts: 0, progress: 0, watched: 0, dueDates: 0, goalHistory: 0 });

function countWrite(w: CutoverWrite): CutoverCounts {
  return {
    concepts: w.map.concepts.length,
    edges: w.map.edges.length,
    links: w.map.links.filter((l) => w.map.log.some((e) => e.type === "ConceptLinked" && e.outcomeId === l.outcomeId && e.conceptId === l.conceptId)).length,
    facts: w.facts.length,
    progress: w.progress.length,
    watched: w.watched.length,
    dueDates: w.dueDates.length,
    goalHistory: w.goalHistory.length,
  };
}

/** A fingerprint of every old column and table the cutover reads. */
async function oldColumnsFingerprint(db: MapDb): Promise<string> {
  const rows = await db.execute<{ fp: string }>(sql`
    select md5(
      coalesce((select string_agg(md5(o.id || o.map_nodes::text || o.map_edges::text || o.progress::text || o.updated_at::text), '' order by o.id) from broadly.outcomes o), '') ||
      coalesce((select string_agg(md5(l::text), '' order by l.id) from broadly.concept_ledger l), '') ||
      coalesce((select string_agg(md5(f::text), '' order by f.id) from broadly.follow_ups f), '') ||
      coalesce((select string_agg(md5(a.id || a.coverage::text || a.updated_at::text), '' order by a.id) from broadly.attachments a), '') ||
      coalesce((select string_agg(md5(r.id || coalesce(r.understanding::text, '')), '' order by r.id) from broadly.resources r), '')
    ) as fp`);
  return (rows as unknown as { fp: string }[])[0]!.fp;
}

async function totals(db: MapDb): Promise<CutoverCounts> {
  const rows = await db.execute<Record<keyof CutoverCounts, number>>(sql`select
    (select count(*)::int from broadly.learner_concepts) as concepts,
    (select count(*)::int from broadly.concept_edges) as edges,
    (select count(*)::int from broadly.outcome_concepts) as links,
    (select count(*)::int from broadly.learner_facts) as facts,
    (select count(*)::int from broadly.progress_states) as progress,
    (select count(*)::int from broadly.watched_marks) as watched,
    (select count(*)::int from broadly.fact_due_dates) as "dueDates",
    (select count(*)::int from broadly.learning_events where type = 'GoalProgressKept') as "goalHistory"`);
  return (rows as unknown as CutoverCounts[])[0]!;
}

/** Every ledger concept should be held (engaged or demonstrated) on the learner's new map. */
async function heldCheck(db: MapDb, learnerIds: string[]): Promise<CutoverReport["held"]> {
  const ledger = learnerIds.length
    ? await db.select({ learnerId: conceptLedger.learnerId, conceptId: conceptLedger.conceptId }).from(conceptLedger).where(inArray(conceptLedger.learnerId, learnerIds))
    : [];
  const held = learnerIds.length
    ? await db
        .select({ learnerId: learnerConcepts.learnerId, key: learnerConcepts.key })
        .from(progressStates)
        .innerJoin(learnerConcepts, eq(learnerConcepts.id, progressStates.conceptId))
        .where(and(inArray(progressStates.learnerId, learnerIds), inArray(progressStates.state, ["engaged", "demonstrated"])))
    : [];
  const ok = new Set(held.map((h) => `${h.learnerId} ${h.key}`));
  const missing = ledger.filter((e) => !ok.has(`${e.learnerId} ${e.conceptId}`));
  return { ledger: ledger.length, survived: ledger.length - missing.length, missing };
}

class DryRun extends Error {}

/**
 * Cut every learner over (or only `learnerIds`), in one transaction. With
 * `apply: false` (the default) the work is checked and then rolled back.
 */
export async function runCutover(db: MapDb, opts: { apply?: boolean; learnerIds?: string[] } = {}): Promise<CutoverReport> {
  let report: CutoverReport | null = null;
  await db
    .transaction(async (tx) => {
      const before = await oldColumnsFingerprint(tx);
      const learnerIds = opts.learnerIds ?? (await tx.select({ id: user.id }).from(user).orderBy(user.id)).map((u) => u.id);
      const written = zero();
      for (const learnerId of learnerIds) {
        const write = cutoverLearner(await loadLegacy(tx, learnerId), await loadExisting(tx, learnerId), newId);
        await storeCutover(tx, learnerId, write);
        const c = countWrite(write);
        for (const k of Object.keys(written) as (keyof CutoverCounts)[]) written[k] += c[k];
      }
      report = {
        learners: learnerIds.length,
        written,
        totals: await totals(tx),
        held: await heldCheck(tx, learnerIds),
        oldColumnsUntouched: (await oldColumnsFingerprint(tx)) === before,
      };
      if (!opts.apply) throw new DryRun();
    })
    .catch((e) => {
      if (!(e instanceof DryRun)) throw e;
    });
  return report!;
}
