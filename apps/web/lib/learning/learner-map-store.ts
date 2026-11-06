/**
 * Loads a learner's map snapshot and stores what the one writer produced.
 * Takes the database handle (or a transaction) so callers choose the scope.
 */
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { conceptEdges, factChains, learnerConcepts, learnerFacts, learningEvents, mapAliases, outcomeConcepts, outcomes, progressStates } from "@/lib/db/schema";
import type * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { writeLearnerMap, type LearnerMapSnapshot, type LearnerMapWrite, type MapConcept, type MapConceptEdge, type MapFact, type MapSource } from "./learner-map";
import { loadSameIdea } from "./same-idea-store";
import { loadConceptNutshells } from "./nutshell-store";
import { withAliases, type AcceptanceWrite, type GoalProgress, type LearnerMapView, type WholeMapSnapshot } from "./learner-map-read";

/** The event that keeps a goal's accepted progress as outcome history (the cutover writes it too). */
export const GOAL_PROGRESS_EVENT = "GoalProgressKept";

export type MapDb = PgDatabase<PgQueryResultHKT, typeof schema, any>;

/**
 * The parts of the learner's map a source can touch: every concept, and the outcome's links.
 * `withEdges`: the stored edges too, for a write that must not join two concepts already joined either way.
 */
export async function loadLearnerMap(db: MapDb, learnerId: string, outcomeId?: string, withEdges = false): Promise<LearnerMapSnapshot> {
  const concepts = await db
    .select({ id: learnerConcepts.id, key: learnerConcepts.key, label: learnerConcepts.label, definition: learnerConcepts.definition, source: learnerConcepts.source })
    .from(learnerConcepts)
    .where(eq(learnerConcepts.learnerId, learnerId));
  const facts = await db.select().from(learnerFacts).where(eq(learnerFacts.learnerId, learnerId));
  const links = outcomeId ? await db.select().from(outcomeConcepts).where(eq(outcomeConcepts.outcomeId, outcomeId)) : [];
  const edges = withEdges ? await db.select().from(conceptEdges).where(eq(conceptEdges.learnerId, learnerId)) : [];
  return {
    // Stored sources are typed by the writer that made them.
    concepts: concepts.map((c) => ({ id: c.id, key: c.key, label: c.label, definition: c.definition, source: c.source as MapConcept["source"] })),
    // Otherwise the writer only reads edges to avoid duplicates, which the unique index already guards.
    edges: edges.map((e) => ({ id: e.id, fromConceptId: e.fromConceptId, toConceptId: e.toConceptId, type: e.type, source: e.source as MapConceptEdge["source"] })),
    facts: facts.map((f) => ({ id: f.id, key: f.key, conceptId: f.conceptId, statement: f.statement, source: f.source as MapFact["source"] })),
    // Chains are only written alongside a Fact the write adds, so the writer never reads them.
    chains: [],
    links: links.map((l) => ({
      id: l.id,
      outcomeId: l.outcomeId,
      conceptId: l.conceptId,
      role: l.role,
      coverage: l.coverage,
      wording: l.wording,
      bloom: l.bloom,
      attachmentId: l.attachmentId,
    })),
  };
}

/**
 * Store a write. Concepts insert by arrival key; if a concurrent write already
 * added one, its stored id wins and the rest of the write follows it.
 */
export async function storeLearnerMapWrite(db: MapDb, learnerId: string, write: LearnerMapWrite, outcomeId?: string) {
  const idFor = new Map<string, string>();
  if (write.concepts.length) {
    await db
      .insert(learnerConcepts)
      .values(write.concepts.map((c) => ({ id: c.id, learnerId, key: c.key, label: c.label, definition: c.definition, source: c.source })))
      .onConflictDoNothing({ target: [learnerConcepts.learnerId, learnerConcepts.key] });
    const stored = await db
      .select({ id: learnerConcepts.id, key: learnerConcepts.key })
      .from(learnerConcepts)
      .where(and(eq(learnerConcepts.learnerId, learnerId), inArray(learnerConcepts.key, write.concepts.map((c) => c.key))));
    const byKey = new Map(stored.map((s) => [s.key, s.id]));
    for (const c of write.concepts) idFor.set(c.id, byKey.get(c.key) ?? c.id);
  }
  const id = (x: string) => idFor.get(x) ?? x;

  if (write.edges.length) {
    await db
      .insert(conceptEdges)
      .values(write.edges.map((e) => ({ id: e.id, learnerId, fromConceptId: id(e.fromConceptId), toConceptId: id(e.toConceptId), type: e.type, source: e.source })))
      .onConflictDoNothing();
  }
  if (write.facts.length) {
    await db
      .insert(learnerFacts)
      .values(write.facts.map((f) => ({ id: f.id, learnerId, conceptId: id(f.conceptId), key: f.key, statement: f.statement, source: f.source })))
      .onConflictDoNothing({ target: [learnerFacts.learnerId, learnerFacts.key] });
    const stored = await db
      .select({ id: learnerFacts.id, key: learnerFacts.key })
      .from(learnerFacts)
      .where(and(eq(learnerFacts.learnerId, learnerId), inArray(learnerFacts.key, write.facts.map((f) => f.key))));
    const byKey = new Map(stored.map((s) => [s.key, s.id]));
    for (const f of write.facts) idFor.set(f.id, byKey.get(f.key) ?? f.id);
  }
  if (write.chains.length) {
    await db.insert(factChains).values(
      write.chains.map((c) => ({ id: c.id, learnerId, conclusionFactId: id(c.conclusionFactId), premiseFactIds: c.premiseFactIds.map(id), source: c.source })),
    );
  }
  if (write.links.length) {
    // A link that already exists only ever improves its coverage; role and wording stay.
    await db
      .insert(outcomeConcepts)
      .values(
        write.links.map((l) => ({ id: l.id, outcomeId: l.outcomeId, conceptId: id(l.conceptId), role: l.role, coverage: l.coverage, wording: l.wording, bloom: l.bloom, attachmentId: l.attachmentId })),
      )
      .onConflictDoUpdate({
        target: [outcomeConcepts.outcomeId, outcomeConcepts.conceptId],
        set: { coverage: sql`excluded.coverage`, attachmentId: sql`coalesce(excluded.attachment_id, ${outcomeConcepts.attachmentId})`, updatedAt: sql`now()` },
      });
  }
  if (write.log.length) {
    await db.insert(learningEvents).values(
      write.log.map((e) => {
        const payload: Record<string, unknown> = { ...e };
        for (const k of ["conceptId", "fromConceptId", "toConceptId", "factId", "conclusionFactId"] as const) if (typeof payload[k] === "string") payload[k] = id(payload[k] as string);
        if (Array.isArray(payload.premiseFactIds)) payload.premiseFactIds = (payload.premiseFactIds as string[]).map(id);
        return { id: newId("evt"), learnerId, outcomeId: "outcomeId" in e ? e.outcomeId : (outcomeId ?? null), type: e.type, payload };
      }),
    );
  }
  /** Resolves a concept or Fact id in the write to the id actually stored. */
  return id;
}

/** Load, write and store one source's input to the learner's map, in one transaction. */
export async function writeToLearnerMap(db: MapDb, learnerId: string, source: MapSource) {
  const outcomeId = source.kind === "planner-link" || source.kind === "untangle-route" || source.kind === "straight-to-practice" ? source.outcomeId : undefined;
  return db.transaction(async (tx) => {
    // A detour's stops are linked beneath the stop they stepped down from, never into a cycle: the stored edges are read for it.
    const snapshot = await loadLearnerMap(tx, learnerId, outcomeId, source.kind === "untangle-route" && !!source.under);
    const write = writeLearnerMap(snapshot, source, newId);
    await storeLearnerMapWrite(tx, learnerId, write, outcomeId);
    return write;
  });
}

/**
 * Everything the read side needs of one learner's map: concepts, edges, every
 * link of their outcomes, Progress State, with Same Idea aliases resolved and
 * the possible matches waiting as Stacks.
 */
export async function loadLearnerMapView(db: MapDb, learnerId: string): Promise<LearnerMapView> {
  const [{ aliases, stacks }, unresolved] = await Promise.all([loadSameIdea(db, learnerId), loadUnresolvedView(db, learnerId)]);
  const view = withAliases({ ...unresolved, stacks }, aliases);
  return { ...view, nutshells: await loadConceptNutshells(db, learnerId, view.aliasOf) };
}

async function loadUnresolvedView(db: MapDb, learnerId: string): Promise<LearnerMapView> {
  const [concepts, edges, links, progress, outs] = await Promise.all([
    db
      .select({ id: learnerConcepts.id, key: learnerConcepts.key, label: learnerConcepts.label, definition: learnerConcepts.definition, source: learnerConcepts.source })
      .from(learnerConcepts)
      .where(eq(learnerConcepts.learnerId, learnerId)),
    db.select().from(conceptEdges).where(eq(conceptEdges.learnerId, learnerId)),
    db
      .select({ link: outcomeConcepts })
      .from(outcomeConcepts)
      .innerJoin(outcomes, eq(outcomes.id, outcomeConcepts.outcomeId))
      .where(eq(outcomes.learnerId, learnerId))
      .orderBy(asc(outcomeConcepts.createdAt), asc(outcomeConcepts.id)),
    db.select().from(progressStates).where(eq(progressStates.learnerId, learnerId)),
    db.select({ id: outcomes.id, label: outcomes.label }).from(outcomes).where(eq(outcomes.learnerId, learnerId)),
  ]);
  return {
    concepts: concepts.map((c) => ({ id: c.id, key: c.key, label: c.label, definition: c.definition, source: c.source as MapConcept["source"] })),
    edges: edges.map((e) => ({ id: e.id, fromConceptId: e.fromConceptId, toConceptId: e.toConceptId, type: e.type, source: e.source as MapConceptEdge["source"] })),
    links: links.map(({ link: l }) => ({
      id: l.id,
      outcomeId: l.outcomeId,
      conceptId: l.conceptId,
      role: l.role,
      coverage: l.coverage,
      wording: l.wording,
      bloom: l.bloom,
      attachmentId: l.attachmentId,
    })),
    progress: progress.map((p) => ({
      conceptId: p.conceptId,
      state: p.state,
      evidenceIds: p.evidenceIds,
      updatedAt: p.updatedAt.toISOString(),
      outcomeId: p.outcomeId,
      ...(p.heldUp ? { heldUp: p.heldUp } : {}),
    })),
    outcomes: outs,
  };
}

/** The learner's map with its Facts and chains, outcomes oldest first: what the whole-map view reads. */
export async function loadWholeMapSnapshot(db: MapDb, learnerId: string): Promise<WholeMapSnapshot> {
  const [view, facts, chains, order] = await Promise.all([
    loadLearnerMapView(db, learnerId),
    db.select({ id: learnerFacts.id, conceptId: learnerFacts.conceptId, statement: learnerFacts.statement }).from(learnerFacts).where(eq(learnerFacts.learnerId, learnerId)).orderBy(asc(learnerFacts.createdAt), asc(learnerFacts.id)),
    db.select({ id: factChains.id, premiseFactIds: factChains.premiseFactIds, conclusionFactId: factChains.conclusionFactId }).from(factChains).where(eq(factChains.learnerId, learnerId)).orderBy(asc(factChains.createdAt), asc(factChains.id)),
    db.select({ id: outcomes.id }).from(outcomes).where(eq(outcomes.learnerId, learnerId)).orderBy(asc(outcomes.createdAt), asc(outcomes.id)),
  ]);
  const rank = new Map(order.map((o, i) => [o.id, i]));
  // A merged-away concept's Facts read under the concept it is the Same Idea as.
  const conceptOf = (id: string) => view.aliasOf?.[id] ?? id;
  return { ...view, outcomes: [...view.outcomes].sort((a, b) => rank.get(a.id)! - rank.get(b.id)!), facts: facts.map((f) => ({ ...f, conceptId: conceptOf(f.conceptId) })), chains };
}

/** The goal's latest accepted progress per outcome, kept as outcome history. */
export async function loadGoalProgress(db: MapDb, learnerId: string, outcomeIds: string[]): Promise<Map<string, GoalProgress>> {
  if (!outcomeIds.length) return new Map();
  const rows = await db
    .select({ outcomeId: learningEvents.outcomeId, payload: learningEvents.payload })
    .from(learningEvents)
    .where(and(eq(learningEvents.learnerId, learnerId), eq(learningEvents.type, GOAL_PROGRESS_EVENT), inArray(learningEvents.outcomeId, outcomeIds)))
    // One transaction stamps its events alike, so the acceptance time breaks the tie.
    .orderBy(asc(learningEvents.createdAt), sql`${learningEvents.payload}->>'updatedAt'`);
  const out = new Map<string, GoalProgress>();
  for (const r of rows) {
    const p = r.payload as Partial<GoalProgress>;
    if (!r.outcomeId || !p.nodeId || !p.state) continue;
    out.set(r.outcomeId, { nodeId: p.nodeId, state: p.state, evidenceIds: p.evidenceIds ?? [], updatedAt: p.updatedAt ?? "" });
  }
  return out;
}

/** Store an accepted offer: Progress State per concept (the current state, so a reopen lowers it), and the goal as outcome history. */
export async function storeAcceptance(db: MapDb, learnerId: string, outcomeId: string, write: Pick<AcceptanceWrite, "concepts" | "goal">) {
  for (const p of write.concepts) {
    const values = { state: p.state, evidenceIds: p.evidenceIds, outcomeId: p.outcomeId, heldUp: p.heldUp ?? null, updatedAt: new Date(p.updatedAt) };
    await db
      .insert(progressStates)
      .values({ id: newId("pst"), learnerId, conceptId: p.conceptId, ...values })
      .onConflictDoUpdate({ target: [progressStates.learnerId, progressStates.conceptId], set: values });
  }
  if (write.goal) {
    await db.insert(learningEvents).values({ id: newId("evt"), learnerId, outcomeId, type: GOAL_PROGRESS_EVENT, payload: { outcomeId, ...write.goal } });
  }
}
