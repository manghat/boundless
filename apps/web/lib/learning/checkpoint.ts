/**
 * A background checkpoint: one learner's map housekeeping, run after a
 * session closes or on the learner's next visit (see checkpoint-schedule.ts),
 * never on their path. Housekeeping only: it never writes Progress State or
 * any judgement about the learner.
 *
 * The first job is identity. Provisional concepts (not yet checked) are the
 * to-do list: each batch embeds them, judges their nearest matches and marks
 * them checked, all in one transaction, so a batch that fails leaves them
 * provisional for the next checkpoint. One batch runs per learner at a time,
 * under a transaction-scoped Postgres advisory lock; a checkpoint that finds
 * the lock taken does nothing, since the batch holding it does the work.
 *
 * Model calls come in through `ops` (the tutor's Same Idea operations), and
 * are recorded as `identity` usage, which never counts against the learner's
 * allowance. Identity's own allowance is `IDENTITY_BATCH` concepts a batch.
 *
 * The second job recounts the video pairs the learner has settled into the
 * shared fixes overlay (shared-fixes-store.ts), with no model calls.
 */
import { and, asc, eq, inArray, isNull, sql } from "drizzle-orm";
import { conceptEdges, learnerConcepts, learningEvents, mapAliases, mapIdentityVerdicts, progressStates } from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { AiCallRecord } from "./cost";
import type { AiCallKind } from "./budget";
import { writeSameIdeaVerdicts, type SameIdeaInput, type SameIdeaJudgement } from "./learner-map";
import type { MapDb } from "./learner-map-store";
import { refreshSharedFixes } from "./shared-fixes-store";
import { IDENTITY_BATCH, sameIdeaCandidates, type Embedding, type IdentityConcept } from "./same-idea";

type Idea = { id: string; label: string; definition: string | null };

export type CheckpointOps = {
  /** Embeddings from another model don't compare, so they're made again. */
  embeddingModel: string;
  embed: (ideas: Idea[]) => Promise<{ embeddings: number[][]; model: string; call: AiCallRecord }>;
  judge: (pairs: { a: Idea; b: Idea }[]) => Promise<{ verdicts: SameIdeaInput[]; call: AiCallRecord | null }>;
  record: (learnerId: string, kind: AiCallKind, call: AiCallRecord) => Promise<unknown>;
};

export type CheckpointResult = { ran: false } | { ran: true; checked: number; judged: number; merged: number };

/** Most embeddings made in one batch (the provisional batch plus any made by another model). */
const EMBED_LIMIT = 200;

/** Takes the learner's checkpoint lock for the rest of the transaction; false when another batch holds it. */
export async function tryLearnerLock(tx: MapDb, learnerId: string): Promise<boolean> {
  const rows = await tx.execute<{ locked: boolean }>(sql`select pg_try_advisory_xact_lock(hashtext('broadly.checkpoint'), hashtext(${learnerId})) as locked`);
  return Boolean((rows as unknown as { locked: boolean }[])[0]?.locked);
}

export async function runCheckpoint(db: MapDb, learnerId: string, ops: CheckpointOps, now = new Date()): Promise<CheckpointResult> {
  const result = await db.transaction(async (tx) => {
    if (!(await tryLearnerLock(tx, learnerId))) return { ran: false as const };
    return identityBatch(tx, learnerId, ops, now);
  });
  // The second job: recount the pairs this learner settled into the shared fixes overlay, in its own transaction.
  if (result.ran) await db.transaction((tx) => refreshSharedFixes(tx, learnerId, now));
  return result;
}

async function identityBatch(tx: MapDb, learnerId: string, ops: CheckpointOps, now: Date): Promise<CheckpointResult> {
  const [rows, aliases, verdicts, progress] = await Promise.all([
    tx
      .select({
        id: learnerConcepts.id,
        label: learnerConcepts.label,
        definition: learnerConcepts.definition,
        embedding: learnerConcepts.embedding,
        embeddingModel: learnerConcepts.embeddingModel,
        checkedAt: learnerConcepts.identityCheckedAt,
        createdAt: learnerConcepts.createdAt,
      })
      .from(learnerConcepts)
      .where(eq(learnerConcepts.learnerId, learnerId))
      .orderBy(asc(learnerConcepts.createdAt), asc(learnerConcepts.id)),
    tx.select().from(mapAliases).where(and(eq(mapAliases.learnerId, learnerId), eq(mapAliases.kind, "concept"))),
    tx.select().from(mapIdentityVerdicts).where(and(eq(mapIdentityVerdicts.learnerId, learnerId), eq(mapIdentityVerdicts.kind, "concept"))).orderBy(asc(mapIdentityVerdicts.createdAt)),
    tx.select({ conceptId: progressStates.conceptId, state: progressStates.state }).from(progressStates).where(eq(progressStates.learnerId, learnerId)),
  ]);
  const batch = new Set(rows.filter((r) => !r.checkedAt).slice(0, IDENTITY_BATCH).map((r) => r.id));
  const current = (r: (typeof rows)[number]): Embedding | null =>
    r.embedding?.length && r.embeddingModel === ops.embeddingModel ? { model: ops.embeddingModel, vector: r.embedding } : null;
  const stale = rows.filter((r) => !current(r));
  const toEmbed = [...stale.filter((r) => batch.has(r.id)), ...stale.filter((r) => !batch.has(r.id))].slice(0, EMBED_LIMIT);

  const embedded = new Map<string, Embedding>();
  if (toEmbed.length) {
    const { embeddings, model, call } = await ops.embed(toEmbed.map(({ id, label, definition }) => ({ id, label, definition })));
    await ops.record(learnerId, "identity", call);
    for (const [i, r] of toEmbed.entries()) {
      const embedding = embeddings[i];
      if (!embedding) continue;
      embedded.set(r.id, { model, vector: embedding });
      await tx.update(learnerConcepts).set({ embedding, embeddingModel: model }).where(eq(learnerConcepts.id, r.id));
    }
  }

  const concepts: IdentityConcept[] = rows.map((r) => ({
    id: r.id,
    label: r.label,
    definition: r.definition,
    embedding: embedded.get(r.id) ?? current(r),
    checked: !batch.has(r.id),
    createdAt: r.createdAt.toISOString(),
  }));
  const judgements: SameIdeaJudgement[] = verdicts.map((v) => ({ aId: v.aId, bId: v.bId, verdict: v.verdict, by: v.by, at: v.createdAt.toISOString() }));
  const state = { aliases: aliases.map((a) => ({ aliasId: a.aliasId, canonicalId: a.canonicalId })), judgements };
  const pairs = sameIdeaCandidates({ concepts, ...state });

  const judged = await ops.judge(pairs.map(({ a, b }) => ({ a: { id: a.id, label: a.label, definition: a.definition }, b: { id: b.id, label: b.label, definition: b.definition } })));
  if (judged.call) await ops.record(learnerId, "identity", judged.call);
  const write = writeSameIdeaVerdicts({ ...state, states: Object.fromEntries(progress.map((p) => [p.conceptId, p.state])) }, judged.verdicts, now.toISOString());
  await storeIdentityWrite(tx, learnerId, write);

  // Only ideas that could be ranked are checked; one left without an embedding stays provisional.
  const checked = [...batch].filter((id) => concepts.find((c) => c.id === id)?.embedding);
  if (checked.length) {
    await tx
      .update(learnerConcepts)
      .set({ identityCheckedAt: now })
      .where(and(eq(learnerConcepts.learnerId, learnerId), inArray(learnerConcepts.id, checked), isNull(learnerConcepts.identityCheckedAt)));
  }
  return { ran: true, checked: checked.length, judged: pairs.length, merged: write.addAliases.length };
}

/** Store what Same Idea verdicts changed: aliases, the verdict log and the domain log. Used by the learner's own verdicts too. */
export async function storeIdentityWrite(tx: MapDb, learnerId: string, write: ReturnType<typeof writeSameIdeaVerdicts>) {
  if (write.removeAliases.length) {
    await tx.delete(mapAliases).where(and(eq(mapAliases.learnerId, learnerId), eq(mapAliases.kind, "concept"), inArray(mapAliases.aliasId, write.removeAliases)));
  }
  if (write.addAliases.length) {
    await tx
      .insert(mapAliases)
      .values(write.addAliases.map((a) => ({ id: newId("als"), learnerId, kind: "concept" as const, aliasId: a.aliasId, canonicalId: a.canonicalId })))
      .onConflictDoNothing();
  }
  if (write.addPartOf.length) {
    const edges = write.addPartOf.map((p) => ({
      id: newId("edg"),
      learnerId,
      fromConceptId: p.narrowerId,
      toConceptId: p.broaderId,
      type: "part-of" as const,
      source: { kind: "same-idea" as const, by: "model" as const },
    }));
    const added = await tx.insert(conceptEdges).values(edges).onConflictDoNothing().returning();
    for (const e of added) {
      await tx.insert(learningEvents).values({
        id: newId("evt"),
        learnerId,
        outcomeId: null,
        type: "ConceptEdgeAdded",
        payload: { type: "ConceptEdgeAdded", edgeId: e.id, fromConceptId: e.fromConceptId, toConceptId: e.toConceptId, edgeType: e.type },
      });
    }
  }
  if (write.judgements.length) {
    await tx.insert(mapIdentityVerdicts).values(
      write.judgements.map((j) => ({ id: newId("idv"), learnerId, kind: "concept" as const, aId: j.aId, bId: j.bId, verdict: j.verdict, by: j.by, createdAt: new Date(j.at) })),
    );
  }
  if (write.log.length) {
    await tx.insert(learningEvents).values(write.log.map((e) => ({ id: newId("evt"), learnerId, outcomeId: null, type: e.type, payload: { ...e } })));
  }
}
