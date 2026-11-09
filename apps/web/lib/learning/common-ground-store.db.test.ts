/**
 * Database-backed checks for the Common Ground store (rebuild and re-cluster),
 * against the dev database only (`DEV_DATABASE_URL`), in transactions that are
 * rolled back. Skipped when it isn't set, never pointed at `DATABASE_URL`, and
 * skipped until the Common Ground migration has been applied there. Model
 * calls are replaced by the fake ops passed in.
 *
 * A rebuild reads every ready understanding, so inside each transaction the
 * database's own ready videos and Common Ground rows are set aside first; the
 * rollback puts them back.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { eq, isNull } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { MapDb } from "./learner-map-store";
import type { ResourceUnderstanding } from "./schemas";
import { rebuildCommonGround, reclusterCommonGround, recordOwnerVerdict, type CommonGroundOps } from "./common-ground-store";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 2, prepare: false, onnotice: () => {} }) : null;
const migrated = sql ? Boolean((await sql`select to_regclass('broadly.common_ground_concepts') is not null as ok`)[0]?.ok) : false;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

async function rolledBack<T>(fn: (tx: MapDb) => Promise<T>): Promise<T> {
  const db = drizzle(sql!, { schema });
  let out: T | undefined;
  await db
    .transaction(async (tx) => {
      await tx.execute(`update broadly.resources set status = 'failed' where status = 'ready'`);
      await tx.delete(schema.commonGroundConcepts);
      await tx.delete(schema.commonGroundVerdicts);
      await tx.delete(schema.commonGroundRebuilds);
      out = await fn(tx);
      throw new Rollback();
    })
    .catch((e) => {
      if (!(e instanceof Rollback)) throw e;
    });
  return out!;
}

type Concept = { slug: string; label: string; description?: string; role?: "core" | "supporting" | "assumed" };

/** A learner holding ready copies of the videos, in order (the first is the earliest understood). */
async function videos(tx: MapDb, list: { externalId: string; concepts: Concept[] }[]) {
  const learnerId = newId("usr");
  await tx.insert(schema.user).values({ id: learnerId, name: "Test", email: `${learnerId}@example.test` });
  for (const [i, v] of list.entries()) {
    const understanding: ResourceUnderstanding = {
      oneLiner: "x",
      summary: "x",
      level: "introductory",
      style: "x",
      concepts: v.concepts.map((c) => ({ id: c.slug, label: c.label, description: c.description ?? `${c.label}.`, role: c.role ?? "core" })),
      relations: [],
      segments: [{ start: 0, end: 60, title: "x", summary: "x", kind: "concept", conceptIds: v.concepts.map((c) => c.slug), onScreen: null }],
      outcomeCandidates: [],
    };
    await tx.insert(schema.resources).values({
      id: newId("res"),
      learnerId,
      provider: "youtube",
      externalId: v.externalId,
      url: `https://youtu.be/${v.externalId}`,
      title: v.externalId,
      status: "ready",
      understanding,
      model: "test",
      createdAt: new Date(Date.UTC(2026, 9, 1, 0, i)),
    });
  }
  return learnerId;
}

/** A 768-wide vector pointing along `dir`. */
const vec = (dir: number[]) => [...dir, ...Array(768 - dir.length).fill(0)];

/** A label of its own: a 768-wide vector with a single 1 picked by the label. */
function oneHot(label: string) {
  let h = 0;
  for (const ch of label) h = (h * 31 + ch.charCodeAt(0)) % 700;
  const v = vec([]);
  v[60 + h] = 1;
  return v;
}

/**
 * Embeds by label from a table (other labels get a direction of their own);
 * judges a pair same when both labels are in one group of `same`, else different.
 * Records every call.
 */
function fakeOps(opts: { vectors: Record<string, number[]>; same: string[][]; model?: string; judgeModel?: string }) {
  const calls = { embedded: [] as string[], judged: [] as string[][] };
  const call = { model: "mock", inputTokens: 10, cachedInputTokens: 0, outputTokens: 5, searchQueries: 0 };
  const sameGroup = (a: string, b: string) => opts.same.some((g) => g.includes(a) && g.includes(b));
  const ops: CommonGroundOps = {
    embeddingModel: opts.model ?? "mock-embedding",
    judgeModel: opts.judgeModel ?? "mock-judge",
    promptVersion: "1.0.0",
    embed: async (ideas) => {
      calls.embedded.push(...ideas.map((i) => i.label));
      return { embeddings: ideas.map((i) => opts.vectors[i.label] ? vec(opts.vectors[i.label]!) : oneHot(i.label)), model: opts.model ?? "mock-embedding", call };
    },
    judge: async (pairs) => {
      calls.judged.push(...pairs.map((p) => [p.a.label, p.b.label]));
      return {
        verdicts: pairs.map((p) => ({ aId: p.a.id, bId: p.b.id, by: "model" as const, verdict: sameGroup(p.a.label, p.b.label) ? ("same" as const) : ("different" as const), grain: "same" as const })),
        call,
      };
    },
  };
  return { ops, calls };
}

async function ideas(tx: MapDb) {
  const rows = await tx.select().from(schema.commonGroundConcepts);
  const byIdea = new Map<string, string[]>();
  for (const r of rows) if (r.commonIdea) byIdea.set(r.commonIdea, [...(byIdea.get(r.commonIdea) ?? []), `${r.externalId}/${r.slug}`].sort());
  return Object.fromEntries([...byIdea].sort());
}

const GD = { slug: "gradient-descent", label: "Gradient descent" };

describe.skipIf(!safe || !migrated)("Common Ground on the dev database", { timeout: 60_000 }, () => {
  it("builds Common Ideas from every ready understanding: one row per video concept, judged pairs stored, usage with no learner", async () => {
    const seen = await rolledBack(async (tx) => {
      await videos(tx, [
        { externalId: "vidA", concepts: [GD, { slug: "loss", label: "Loss function" }] },
        { externalId: "vidB", concepts: [{ slug: "gd", label: "Gradient Descent" }, { slug: "cost", label: "Cost function" }] },
        { externalId: "vidC", concepts: [{ slug: "descent", label: "Steepest descent" }, { slug: "matrix", label: "Matrix" }] },
      ]);
      const { ops, calls } = fakeOps({
        vectors: { "Gradient descent": [1, 0], "Gradient Descent": [1, 0], "Steepest descent": [0.98, 0.2], "Loss function": [0, 1], "Cost function": [0.1, 1] },
        same: [["Gradient descent", "Gradient Descent", "Steepest descent"], ["Loss function", "Cost function"]],
      });
      const result = await rebuildCommonGround(tx, ops, { seed: true });
      const rows = await tx.select().from(schema.commonGroundConcepts);
      const usage = await tx.select().from(schema.aiUsage).where(eq(schema.aiUsage.kind, "common-ground"));
      const rebuilds = await tx.select().from(schema.commonGroundRebuilds);
      return { result, rows, usage, rebuilds, ideas: await ideas(tx), calls };
    });
    expect(seen.rows).toHaveLength(6);
    expect(seen.rows.every((r) => r.embeddingModel === "mock-embedding" && r.embedding?.length === 768)).toBe(true);
    expect(seen.ideas).toEqual({
      "vidA/gradient-descent": ["vidA/gradient-descent", "vidB/gd", "vidC/descent"],
      "vidA/loss": ["vidA/loss", "vidB/cost"],
    });
    expect(seen.result).toMatchObject({ concepts: 6, commonIdeas: 2, pairsLeft: 0 });
    expect(seen.calls.judged.length).toBe(seen.result.pairsJudged);
    expect(seen.rebuilds).toEqual([expect.objectContaining({ status: "finished", seed: true, commonIdeas: 2, concepts: 6 })]);
    expect(seen.usage.length).toBeGreaterThan(0);
    expect(seen.usage.every((u) => u.learnerId === null)).toBe(true);
  });

  it("never judges two concepts of one video", async () => {
    const seen = await rolledBack(async (tx) => {
      await videos(tx, [{ externalId: "vidA", concepts: [GD, { slug: "gd2", label: "Gradient descent" }] }, { externalId: "vidB", concepts: [{ slug: "m", label: "Matrix" }] }]);
      const { ops, calls } = fakeOps({ vectors: { "Gradient descent": [1, 0] }, same: [["Gradient descent"]] });
      await rebuildCommonGround(tx, ops, { seed: true });
      return { calls, ideas: await ideas(tx) };
    });
    expect(seen.calls.judged).toEqual([]);
    expect(seen.ideas).toEqual({});
  });

  it("a second rebuild makes no judge calls; a changed description re-embeds and re-judges only its pairs; a stale-model row is re-embedded in place", async () => {
    const seen = await rolledBack(async (tx) => {
      const learnerId = await videos(tx, [
        { externalId: "vidA", concepts: [GD, { slug: "loss", label: "Loss function" }] },
        { externalId: "vidB", concepts: [{ slug: "gd", label: "Gradient Descent" }, { slug: "cost", label: "Cost function" }] },
      ]);
      const opts = { vectors: { "Gradient descent": [1, 0], "Gradient Descent": [1, 0], "Loss function": [0, 1], "Cost function": [0.1, 1] }, same: [["Gradient descent", "Gradient Descent"], ["Loss function", "Cost function"]] };
      await rebuildCommonGround(tx, fakeOps(opts).ops, { seed: true });
      const again = fakeOps(opts);
      await rebuildCommonGround(tx, again.ops);

      // vidA's ready copy changes the loss description (only the earliest copy is read).
      const [res] = await tx.select().from(schema.resources).where(eq(schema.resources.learnerId, learnerId)).orderBy(schema.resources.createdAt).limit(1);
      const u = res!.understanding!;
      await tx
        .update(schema.resources)
        .set({ understanding: { ...u, concepts: u.concepts.map((c) => (c.id === "loss" ? { ...c, description: "How wrong the model is." } : c)) } })
        .where(eq(schema.resources.id, res!.id));
      const changed = fakeOps(opts);
      await rebuildCommonGround(tx, changed.ops);

      const moved = fakeOps({ ...opts, model: "mock-embedding-2" });
      await rebuildCommonGround(tx, moved.ops);
      const rows = await tx.select().from(schema.commonGroundConcepts);
      return { again: again.calls, changed: changed.calls, moved: moved.calls, rows, ideas: await ideas(tx) };
    });
    expect(seen.again).toEqual({ embedded: [], judged: [] });
    expect(seen.changed.embedded).toEqual(["Loss function"]);
    expect(seen.changed.judged).toEqual([["Loss function", "Cost function"]]);
    expect(seen.moved.embedded.sort()).toEqual(["Cost function", "Gradient Descent", "Gradient descent", "Loss function"]);
    expect(seen.moved.judged).toEqual([]);
    expect(seen.rows).toHaveLength(4);
    expect(seen.rows.every((r) => r.embeddingModel === "mock-embedding-2")).toBe(true);
    expect(Object.keys(seen.ideas)).toHaveLength(2);
  });

  it("with a pair limit, leftover pairs wait for the next rebuild", async () => {
    const seen = await rolledBack(async (tx) => {
      await videos(tx, [
        { externalId: "vidA", concepts: [GD, { slug: "loss", label: "Loss function" }, { slug: "m", label: "Matrix" }] },
        { externalId: "vidB", concepts: [{ slug: "gd", label: "Gradient descent" }, { slug: "loss", label: "Loss function" }, { slug: "m", label: "Matrix" }] },
      ]);
      const opts = { vectors: {}, same: [["Gradient descent"], ["Loss function"], ["Matrix"]] };
      const first = await rebuildCommonGround(tx, fakeOps(opts).ops, { pairLimit: 2 });
      const second = await rebuildCommonGround(tx, fakeOps(opts).ops, { pairLimit: 2 });
      const third = fakeOps(opts);
      await rebuildCommonGround(tx, third.ops, { pairLimit: 2 });
      return { first, second, third: third.calls, ideas: await ideas(tx) };
    });
    expect(seen.first).toMatchObject({ pairsJudged: 2, pairsLeft: 1, commonIdeas: 2 });
    expect(seen.second).toMatchObject({ pairsJudged: 1, pairsLeft: 0, commonIdeas: 3 });
    expect(seen.third.judged).toEqual([]);
  });

  it("an owner verdict overrides the model, survives a rebuild, and re-clustering makes no model calls; the opposite verdict undoes it", async () => {
    const seen = await rolledBack(async (tx) => {
      await videos(tx, [
        { externalId: "vidA", concepts: [GD] },
        { externalId: "vidB", concepts: [{ slug: "gd", label: "Gradient Descent" }] },
        { externalId: "vidC", concepts: [{ slug: "sd", label: "Steepest descent" }] },
      ]);
      const opts = { vectors: { "Gradient descent": [1, 0], "Gradient Descent": [1, 0], "Steepest descent": [0.98, 0.2] }, same: [["Gradient descent", "Gradient Descent"]] };
      const { ops } = fakeOps(opts);
      await rebuildCommonGround(tx, ops, { seed: true });
      const before = await ideas(tx);

      await recordOwnerVerdict(tx, { aKey: "vidA/gradient-descent", bKey: "vidC/sd", verdict: "same", reason: "Steepest descent is gradient descent here." });
      await reclusterCommonGround(tx, ops);
      const promoted = await ideas(tx);

      const later = fakeOps(opts);
      await rebuildCommonGround(tx, later.ops);
      const rebuilt = await ideas(tx);

      await recordOwnerVerdict(tx, { aKey: "vidC/sd", bKey: "vidA/gradient-descent", verdict: "different", reason: "Changed my mind." });
      await reclusterCommonGround(tx, ops);
      const undone = await ideas(tx);
      const owner = await tx.select().from(schema.commonGroundVerdicts).where(eq(schema.commonGroundVerdicts.by, "owner"));
      return { before, promoted, rebuilt, undone, later: later.calls, owner };
    });
    expect(seen.before).toEqual({ "vidA/gradient-descent": ["vidA/gradient-descent", "vidB/gd"] });
    expect(seen.promoted).toEqual({ "vidA/gradient-descent": ["vidA/gradient-descent", "vidB/gd", "vidC/sd"] });
    expect(seen.rebuilt).toEqual(seen.promoted);
    expect(seen.later.judged).toEqual([]);
    expect(seen.undone).toEqual(seen.before);
    expect(seen.owner.map((o) => [o.aKey, o.bKey, o.verdict, o.reason])).toEqual([
      ["vidA/gradient-descent", "vidC/sd", "same", "Steepest descent is gradient descent here."],
      ["vidA/gradient-descent", "vidC/sd", "different", "Changed my mind."],
    ]);
  });

  it("flags a member far from its centre, and the flagged Common Idea stays in use", async () => {
    const seen = await rolledBack(async (tx) => {
      await videos(tx, [
        { externalId: "vidA", concepts: [GD] },
        { externalId: "vidB", concepts: [{ slug: "gd", label: "Gradient descent" }] },
      ]);
      // Equal labels are nominated even when the embeddings sit apart.
      await rebuildCommonGround(tx, fakeOps({ vectors: { "Gradient descent": [1, 0] }, same: [["Gradient descent"]] }).ops, { seed: true });
      await tx.update(schema.commonGroundConcepts).set({ embedding: vec([1, 1]) }).where(eq(schema.commonGroundConcepts.externalId, "vidB"));
      const result = await reclusterCommonGround(tx, { embeddingModel: "mock-embedding", judgeModel: "mock-judge", promptVersion: "1.0.0" });
      const rows = await tx.select().from(schema.commonGroundConcepts);
      return { result, rows };
    });
    expect(seen.result).toMatchObject({ commonIdeas: 1, flagged: 1 });
    expect(seen.rows.find((r) => r.externalId === "vidB")).toMatchObject({ commonIdea: "vidA/gradient-descent", flag: "far-from-centre" });
  });

  it("drops concepts of a video no longer understood anywhere out of every Common Idea", async () => {
    const seen = await rolledBack(async (tx) => {
      const learnerId = await videos(tx, [
        { externalId: "vidA", concepts: [GD] },
        { externalId: "vidB", concepts: [{ slug: "gd", label: "Gradient descent" }] },
      ]);
      const opts = { vectors: { "Gradient descent": [1, 0] }, same: [["Gradient descent"]] };
      await rebuildCommonGround(tx, fakeOps(opts).ops, { seed: true });
      await tx.update(schema.resources).set({ status: "failed" }).where(eq(schema.resources.learnerId, learnerId));
      await rebuildCommonGround(tx, fakeOps(opts).ops);
      return tx.select().from(schema.commonGroundConcepts).where(isNull(schema.commonGroundConcepts.commonIdea));
    });
    expect(seen).toHaveLength(2);
  });
});
