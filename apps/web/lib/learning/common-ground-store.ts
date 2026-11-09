/**
 * The Common Ground store: rebuild, re-cluster and the owner's verdicts, over
 * a database handle, with the model operations injected (`ops`). The rules
 * live in common-ground.ts; this reads and writes what they decide.
 *
 * A rebuild:
 *   1. reads the earliest ready understanding of every video and upserts one
 *      row per video concept (rows are never deleted, so evidence survives);
 *   2. embeds only rows that are new, whose text changed, or whose embedding
 *      is from another model (re-embedded in place);
 *   3. nominates cross-video pairs and judges those with no reusable verdict,
 *      in batches of 40, up to `pairLimit` (none by default), storing each
 *      batch's verdicts as it goes;
 *   4. clusters from stored verdicts (owner rows win), with one extra judge
 *      call per member-only edge, and writes every row's Common Idea and flag
 *      in one transaction.
 *
 * Model calls are recorded as `ai_usage` kind `common-ground` with no learner,
 * so they draw from no learner's pool. Model calls are never made inside a
 * transaction: the pooler can't hold one open across them.
 */
import { createHash } from "node:crypto";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { aiUsage, commonGroundConcepts, commonGroundRebuilds, commonGroundVerdicts, ownerAlerts, resources } from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { AiCallRecord } from "./cost";
import type { SameIdeaInput } from "./learner-map";
import type { MapDb } from "./learner-map-store";
import {
  clusterCommonIdeas,
  conceptKey,
  effectiveVerdicts,
  nominatePairs,
  pairKey,
  sortedPair,
  type Clustering,
  type PairVerdict,
  type StoredVerdict,
  type VideoConcept,
} from "./common-ground";

type Idea = { id: string; label: string; definition: string | null };

/** Which models a verdict or embedding must come from to count. */
export type CommonGroundModels = {
  /** Rows embedded by another model are re-embedded, and never compared. */
  embeddingModel: string;
  /** A model verdict is reused only while the judge model and prompt version match. */
  judgeModel: string;
  promptVersion: string;
};

/** The model operations a rebuild uses: the Same Idea embedder and judge (`commonGroundOps` in lib/ai/common-ground.ts). */
export type CommonGroundOps = CommonGroundModels & {
  embed: (ideas: Idea[]) => Promise<{ embeddings: number[][]; model: string; call: AiCallRecord }>;
  /** Judges each pair; `a` and `b` come in key order, so the grain reads against them. */
  judge: (pairs: { a: Idea; b: Idea }[]) => Promise<{ verdicts: SameIdeaInput[]; call: AiCallRecord | null }>;
};

export type RebuildOptions = {
  /** The seed's rebuild: no pair limit, never flags growth. */
  seed?: boolean;
  /** Most new pairs judged (re-checks against a centre included); the rest wait for the next rebuild. Null or absent: no limit. */
  pairLimit?: number | null;
  now?: Date;
};

export type ClusterCounts = { concepts: number; commonIdeas: number; flagged: number };
export type RebuildResult = ClusterCounts & { rebuildId: string; embedded: number; pairsJudged: number; pairsLeft: number };

/** Pairs per judge call. */
export const JUDGE_BATCH = 40;
/** Ideas per embedding call. */
const EMBED_BATCH = 100;

const hash = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 32);
/** The embedded text is the label and description (as Same Idea embeds them), so this changes exactly when it does. */
const textHash = (label: string, description: string) => hash(`${label}\n${description}`);

/** Starts a rebuild row. The trigger (#320) claims one under its lease instead and passes its id to `runRebuild`. */
export async function startRebuild(db: MapDb, opts: { seed?: boolean; now?: Date } = {}): Promise<string> {
  const id = newId("cgr");
  const now = opts.now ?? new Date();
  await db.insert(commonGroundRebuilds).values({ id, seed: Boolean(opts.seed), status: "running", startedAt: now, heartbeatAt: now });
  return id;
}

/** Starts and runs a rebuild. A failure marks the row failed and rethrows. */
export async function rebuildCommonGround(db: MapDb, ops: CommonGroundOps, opts: RebuildOptions = {}): Promise<RebuildResult> {
  const rebuildId = await startRebuild(db, opts);
  return runRebuild(db, rebuildId, ops, opts);
}

export async function runRebuild(db: MapDb, rebuildId: string, ops: CommonGroundOps, opts: RebuildOptions = {}): Promise<RebuildResult> {
  try {
    return await rebuild(db, rebuildId, ops, opts);
  } catch (err) {
    await db
      .update(commonGroundRebuilds)
      .set({ status: "failed", finishedAt: new Date(), error: err instanceof Error ? err.message : String(err) })
      .where(eq(commonGroundRebuilds.id, rebuildId));
    throw err;
  }
}

async function rebuild(db: MapDb, rebuildId: string, ops: CommonGroundOps, opts: RebuildOptions): Promise<RebuildResult> {
  const limit = opts.seed ? Infinity : (opts.pairLimit ?? Infinity);
  const record = (call: AiCallRecord) => recordUsage(db, call);

  // 1. Upsert a row per video concept of each video's earliest ready copy.
  const copies = await earliestReadyCopies(db);
  const wanted = copies.flatMap((v) =>
    v.understanding.concepts.map((c) => ({ externalId: v.externalId, slug: c.id, label: c.label, description: c.description, role: c.role, textHash: textHash(c.label, c.description) })),
  );
  const held = await db.select({ externalId: commonGroundConcepts.externalId, slug: commonGroundConcepts.slug, textHash: commonGroundConcepts.textHash, role: commonGroundConcepts.role, embeddingModel: commonGroundConcepts.embeddingModel, embedded: sql<boolean>`${commonGroundConcepts.embedding} is not null` }).from(commonGroundConcepts);
  const heldByKey = new Map(held.map((r) => [conceptKey(r.externalId, r.slug), r]));
  const changed = wanted.filter((w) => {
    const h = heldByKey.get(conceptKey(w.externalId, w.slug));
    return !h || h.textHash !== w.textHash || h.role !== w.role;
  });
  for (let i = 0; i < changed.length; i += 500) {
    await db
      .insert(commonGroundConcepts)
      .values(changed.slice(i, i + 500).map((w) => ({ id: newId("cgc"), ...w })))
      .onConflictDoUpdate({
        target: [commonGroundConcepts.externalId, commonGroundConcepts.slug],
        set: {
          label: sql`excluded.label`,
          description: sql`excluded.description`,
          role: sql`excluded.role`,
          // A changed text drops its embedding, so it is made again below.
          embedding: sql`case when ${commonGroundConcepts.textHash} = excluded.text_hash then ${commonGroundConcepts.embedding} else null end`,
          textHash: sql`excluded.text_hash`,
          updatedAt: sql`now()`,
        },
      });
  }

  // 2. Embed what is new, changed or from another model.
  const toEmbed = wanted.filter((w) => {
    const h = heldByKey.get(conceptKey(w.externalId, w.slug));
    return !h || !h.embedded || h.textHash !== w.textHash || h.embeddingModel !== ops.embeddingModel;
  });
  for (let i = 0; i < toEmbed.length; i += EMBED_BATCH) {
    const batch = toEmbed.slice(i, i + EMBED_BATCH);
    const { embeddings, model, call } = await ops.embed(batch.map((w) => ({ id: conceptKey(w.externalId, w.slug), label: w.label, definition: w.description })));
    await record(call);
    for (const [j, w] of batch.entries()) {
      const embedding = embeddings[j];
      if (!embedding) continue;
      await db
        .update(commonGroundConcepts)
        .set({ embedding, embeddingModel: model, updatedAt: new Date() })
        .where(and(eq(commonGroundConcepts.externalId, w.externalId), eq(commonGroundConcepts.slug, w.slug)));
    }
  }

  // 3. Nominate and judge.
  let input = await loadClusterInput(db, ops);
  let budget = limit;
  let pairsJudged = 0;
  const judge = async (pairs: { aKey: string; bKey: string }[]) => {
    const take = pairs.slice(0, Math.max(0, budget));
    for (let i = 0; i < take.length; i += JUDGE_BATCH) {
      await judgeBatch(db, ops, input, take.slice(i, i + JUDGE_BATCH), record);
      await db.update(commonGroundRebuilds).set({ heartbeatAt: new Date() }).where(eq(commonGroundRebuilds.id, rebuildId));
    }
    budget -= take.length;
    pairsJudged += take.length;
    return pairs.length - take.length;
  };
  const nominated = nominatePairs(input.concepts);
  let pairsLeft = await judge(nominated.filter((p) => !input.verdicts.has(pairKey(p.aKey, p.bKey))));

  // 4. Cluster; member-only edges get one judge call against the centre, then cluster again.
  input = await loadClusterInput(db, ops);
  let clustering = clusterCommonIdeas(input.concepts, input.verdicts, input.before);
  const asked = new Set<string>();
  while (clustering.recheck.some((p) => !asked.has(pairKey(p.aKey, p.bKey)))) {
    const fresh = clustering.recheck.filter((p) => !asked.has(pairKey(p.aKey, p.bKey)));
    for (const p of fresh) asked.add(pairKey(p.aKey, p.bKey));
    const left = await judge(fresh);
    if (left === fresh.length) {
      pairsLeft += left;
      break;
    }
    pairsLeft += left;
    input = await loadClusterInput(db, ops);
    clustering = clusterCommonIdeas(input.concepts, input.verdicts, input.before);
  }

  const counts = await writeClustering(db, input, clustering);
  await db
    .update(commonGroundRebuilds)
    .set({ status: "finished", finishedAt: new Date(), heartbeatAt: new Date(), ...counts, pairsJudged, pairsLeft })
    .where(eq(commonGroundRebuilds.id, rebuildId));
  if (counts.flagged > 0 || opts.seed) await raiseRebuildAlert(db, rebuildId, counts);
  return { rebuildId, embedded: toEmbed.length, pairsJudged, pairsLeft, ...counts };
}

/**
 * Clusters again from stored verdicts and embeddings, with no model calls:
 * run after each owner verdict. Pairs that would need a judge call wait for
 * the next rebuild.
 */
export async function reclusterCommonGround(db: MapDb, models: CommonGroundModels): Promise<ClusterCounts> {
  const input = await loadClusterInput(db, models);
  return writeClustering(db, input, clusterCommonIdeas(input.concepts, input.verdicts, input.before));
}

/**
 * The owner's word on a pair of video concepts (Promote: `same`; Retire:
 * `different`), appended with a one-line reason. It wins over the model and
 * survives every rebuild; the opposite word undoes it. Re-cluster afterwards.
 */
export async function recordOwnerVerdict(
  db: MapDb,
  input: { aKey: string; bKey: string; verdict: "same" | "different"; reason: string },
  now = new Date(),
): Promise<void> {
  const reason = input.reason.trim();
  if (!reason) throw new Error("An owner verdict needs a reason.");
  const [aKey, bKey] = sortedPair(input.aKey, input.bKey);
  const hashes = await textHashes(db, [aKey, bKey]);
  await db.insert(commonGroundVerdicts).values({
    id: newId("cgv"),
    aKey,
    bKey,
    pairHash: pairHashOf(hashes, aKey, bKey) ?? "",
    judgeModel: null,
    promptVersion: null,
    verdict: input.verdict,
    grain: "same",
    by: "owner",
    reason,
    createdAt: now,
  });
}

// ---------------------------------------------------------------------------

type ClusterInput = {
  concepts: VideoConcept[];
  verdicts: Map<string, PairVerdict>;
  /** Each concept's Common Idea after the last finished rebuild, or null before the first. */
  before: Record<string, string | null> | null;
  ideas: Map<string, { label: string; description: string }>;
};

/** Each video's earliest ready copy: the shared understanding Common Ground is built from. */
async function earliestReadyCopies(db: MapDb) {
  const rows = await db
    .selectDistinctOn([resources.externalId], { externalId: resources.externalId, understanding: resources.understanding, createdAt: resources.createdAt })
    .from(resources)
    .where(and(eq(resources.status, "ready"), sql`${resources.understanding} is not null`))
    .orderBy(resources.externalId, asc(resources.createdAt), asc(resources.id));
  return rows.flatMap((r) => (r.understanding ? [{ externalId: r.externalId, understanding: r.understanding, videoAt: r.createdAt }] : []));
}

/** Concept rows of videos that still have a ready copy, stored verdicts, and the last clustering. */
async function loadClusterInput(db: MapDb, models: CommonGroundModels): Promise<ClusterInput> {
  const videoAt = db
    .select({ externalId: resources.externalId, at: sql<Date>`min(${resources.createdAt})`.as("at") })
    .from(resources)
    .where(and(eq(resources.status, "ready"), sql`${resources.understanding} is not null`))
    .groupBy(resources.externalId)
    .as("video_at");
  const [rows, all, finished] = await Promise.all([
    db
      .select({ row: commonGroundConcepts, videoAt: videoAt.at })
      .from(commonGroundConcepts)
      .leftJoin(videoAt, eq(videoAt.externalId, commonGroundConcepts.externalId)),
    db.select().from(commonGroundVerdicts),
    db.select({ n: sql<number>`count(*)::int` }).from(commonGroundRebuilds).where(eq(commonGroundRebuilds.status, "finished")),
  ]);
  const live = rows.filter((r) => r.videoAt);
  const concepts: VideoConcept[] = live.map(({ row: r, videoAt: at }) => ({
    key: conceptKey(r.externalId, r.slug),
    externalId: r.externalId,
    slug: r.slug,
    label: r.label,
    description: r.description,
    role: r.role,
    videoAt: new Date(at!).toISOString(),
    embedding: r.embedding && r.embeddingModel === models.embeddingModel ? { model: r.embeddingModel, vector: r.embedding } : null,
  }));
  const hashes = new Map(rows.map(({ row: r }) => [conceptKey(r.externalId, r.slug), r.textHash]));
  const stored: StoredVerdict[] = all.map((v) => ({
    aKey: v.aKey,
    bKey: v.bKey,
    verdict: v.verdict,
    grain: v.grain,
    by: v.by,
    pairHash: v.pairHash,
    judgeModel: v.judgeModel,
    promptVersion: v.promptVersion,
    at: v.createdAt.toISOString(),
  }));
  const verdicts = effectiveVerdicts(stored, { pairHash: (a, b) => pairHashOf(hashes, a, b), judgeModel: models.judgeModel, promptVersion: models.promptVersion });
  const before = finished[0]?.n ? Object.fromEntries(rows.map(({ row: r }) => [conceptKey(r.externalId, r.slug), r.commonIdea])) : null;
  return { concepts, verdicts, before, ideas: new Map(rows.map(({ row: r }) => [conceptKey(r.externalId, r.slug), { label: r.label, description: r.description }])) };
}

/** The hash a model verdict was judged under, from both concepts' text hashes; null while either is unknown. */
export const pairHashOf = (hashes: ReadonlyMap<string, string>, aKey: string, bKey: string) => {
  const a = hashes.get(aKey);
  const b = hashes.get(bKey);
  return a && b ? hash(`${a} ${b}`) : null;
};

async function textHashes(db: MapDb, keys: string[]): Promise<Map<string, string>> {
  const pairs = keys.map((k) => {
    const i = k.indexOf("/");
    return { externalId: k.slice(0, i), slug: k.slice(i + 1) };
  });
  const rows = await db
    .select({ externalId: commonGroundConcepts.externalId, slug: commonGroundConcepts.slug, textHash: commonGroundConcepts.textHash })
    .from(commonGroundConcepts)
    .where(inArray(commonGroundConcepts.externalId, pairs.map((p) => p.externalId)));
  return new Map(rows.map((r) => [conceptKey(r.externalId, r.slug), r.textHash]));
}

async function judgeBatch(db: MapDb, ops: CommonGroundOps, input: ClusterInput, pairs: { aKey: string; bKey: string }[], record: (call: AiCallRecord) => Promise<void>) {
  const idea = (key: string): Idea => ({ id: key, label: input.ideas.get(key)!.label, definition: input.ideas.get(key)!.description });
  const { verdicts, call } = await ops.judge(pairs.map((p) => ({ a: idea(p.aKey), b: idea(p.bKey) })));
  if (call) await record(call);
  const hashes = await textHashes(db, pairs.flatMap((p) => [p.aKey, p.bKey]));
  const now = new Date();
  const rows = verdicts.flatMap((v) => {
    if (v.by !== "model") return [];
    const [aKey, bKey] = sortedPair(v.aId, v.bId);
    // The judge was asked in key order; if it answered the other way round, its grain flips.
    const grain = aKey === v.aId ? v.grain : v.grain === "a-narrower" ? "b-narrower" : v.grain === "b-narrower" ? "a-narrower" : v.grain;
    return [{ id: newId("cgv"), aKey, bKey, pairHash: pairHashOf(hashes, aKey, bKey) ?? "", judgeModel: ops.judgeModel, promptVersion: ops.promptVersion, verdict: v.verdict, grain, by: "model" as const, reason: null, createdAt: now }];
  });
  if (rows.length) await db.insert(commonGroundVerdicts).values(rows);
}

/** Every row's Common Idea and flag, in one transaction. Rows of videos no longer understood belong to none. */
async function writeClustering(db: MapDb, input: ClusterInput, clustering: Clustering): Promise<ClusterCounts> {
  const ideaOf = new Map<string, string>();
  for (const idea of clustering.ideas) for (const m of idea.members) ideaOf.set(m, idea.centre);
  const set = input.concepts.filter((c) => ideaOf.has(c.key) || clustering.flags[c.key]);
  await db.transaction(async (tx) => {
    await tx.update(commonGroundConcepts).set({ commonIdea: null, flag: null }).where(sql`${commonGroundConcepts.commonIdea} is not null or ${commonGroundConcepts.flag} is not null`);
    for (let i = 0; i < set.length; i += 1000) {
      const chunk = set.slice(i, i + 1000);
      const list = (f: (c: VideoConcept) => string | null) => sql.join(chunk.map((c) => sql`${f(c)}`), sql`, `);
      await tx.execute(sql`
        update ${commonGroundConcepts} as c
        set common_idea = v.idea, flag = v.flag
        from (select unnest(array[${list((c) => c.externalId)}]::text[]) as external_id,
                     unnest(array[${list((c) => c.slug)}]::text[]) as slug,
                     unnest(array[${list((c) => ideaOf.get(c.key) ?? null)}]::text[]) as idea,
                     unnest(array[${list((c) => clustering.flags[c.key] ?? null)}]::text[]) as flag) as v
        where c.external_id = v.external_id and c.slug = v.slug`);
    }
  });
  // Flagged for a look: each Common Idea with a flagged concept counts once, as does a flagged concept in none.
  const flagged = new Set(Object.keys(clustering.flags).map((k) => ideaOf.get(k) ?? k)).size;
  return { concepts: input.concepts.length, commonIdeas: clustering.ideas.length, flagged };
}

/**
 * The owner's Desk alert for a rebuild (#300): one per rebuild, keyed by its
 * id, raised when something is flagged and after the seed. It links to the
 * review page, where the details live.
 */
async function raiseRebuildAlert(db: MapDb, rebuildId: string, counts: ClusterCounts): Promise<void> {
  const message = commonGroundAlertMessage(counts);
  const raised = await db
    .insert(ownerAlerts)
    .values({ id: newId("alr"), kind: "common-ground", key: rebuildId, message, payload: { rebuildId, ...counts } })
    .onConflictDoNothing()
    .returning({ id: ownerAlerts.id });
  if (raised.length) console.error(`[owner-alert] ${message}`);
}

/** "Common Ground rebuilt: 412 Common Ideas, 7 flagged for a look." */
export function commonGroundAlertMessage(counts: { commonIdeas: number; flagged: number }): string {
  return `Common Ground rebuilt: ${counts.commonIdeas} Common Idea${counts.commonIdeas === 1 ? "" : "s"}, ${counts.flagged} flagged for a look.`;
}

/** Rebuild calls belong to no learner and draw from no pool. Never throws: accounting must not break a rebuild. */
async function recordUsage(db: MapDb, call: AiCallRecord): Promise<void> {
  const { name: _name, ...usage } = call;
  try {
    await db.insert(aiUsage).values({ id: newId("use"), learnerId: null, kind: "common-ground", ...usage });
  } catch (err) {
    console.error("[common-ground] usage not recorded", err);
  }
}
