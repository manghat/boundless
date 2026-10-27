/**
 * Loads a learner's map snapshot and stores what the one writer produced.
 * Takes the database handle (or a transaction) so callers choose the scope.
 */
import { and, eq, inArray, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { conceptEdges, factChains, learnerConcepts, learnerFacts, learningEvents, outcomeConcepts } from "@/lib/db/schema";
import type * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { writeLearnerMap, type LearnerMapSnapshot, type LearnerMapWrite, type MapConcept, type MapFact, type MapSource } from "./learner-map";

export type MapDb = PgDatabase<PgQueryResultHKT, typeof schema, any>;

/** The parts of the learner's map a source can touch: every concept, and the outcome's links. */
export async function loadLearnerMap(db: MapDb, learnerId: string, outcomeId?: string): Promise<LearnerMapSnapshot> {
  const concepts = await db.select().from(learnerConcepts).where(eq(learnerConcepts.learnerId, learnerId));
  const facts = await db.select().from(learnerFacts).where(eq(learnerFacts.learnerId, learnerId));
  const links = outcomeId ? await db.select().from(outcomeConcepts).where(eq(outcomeConcepts.outcomeId, outcomeId)) : [];
  return {
    // Stored sources are typed by the writer that made them.
    concepts: concepts.map((c) => ({ id: c.id, key: c.key, label: c.label, definition: c.definition, source: c.source as MapConcept["source"] })),
    // The writer only reads edges to avoid duplicates, which the unique index already guards.
    edges: [],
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
  const outcomeId = source.kind === "planner-link" ? source.outcomeId : undefined;
  return db.transaction(async (tx) => {
    const snapshot = await loadLearnerMap(tx, learnerId, outcomeId);
    const write = writeLearnerMap(snapshot, source, newId);
    await storeLearnerMapWrite(tx, learnerId, write, outcomeId);
    return write;
  });
}
