/**
 * Database-backed checks for the owner's review of Common Ground (#323): the
 * rebuild alert, the review page's read, and Promote / Retire. Against the
 * dev database only (`DEV_DATABASE_URL`), in transactions that are rolled
 * back; skipped when it isn't set, never pointed at `DATABASE_URL`, and
 * skipped until the Common Ground migration has been applied there. Model
 * calls are replaced by fakes.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { MapDb } from "./learner-map-store";
import type { ResourceUnderstanding } from "./schemas";
import { rebuildCommonGround, type CommonGroundOps } from "./common-ground-store";
import { loadCommonGroundReview, saveOwnerVerdict } from "./common-ground-review";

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
      await tx.delete(schema.ownerAlerts).where(eq(schema.ownerAlerts.kind, "common-ground"));
      out = await fn(tx);
      throw new Rollback();
    })
    .catch((e) => {
      if (!(e instanceof Rollback)) throw e;
    });
  return out!;
}

type Concept = { slug: string; label: string; role?: "core" | "supporting" | "assumed" };

/** Ready copies of the videos, in order (the first is the earliest understood), titled "Video <id>". */
async function videos(tx: MapDb, list: { externalId: string; concepts: Concept[] }[]) {
  const learnerId = newId("usr");
  await tx.insert(schema.user).values({ id: learnerId, name: "Test", email: `${learnerId}@example.test` });
  for (const [i, v] of list.entries()) {
    const understanding: ResourceUnderstanding = {
      oneLiner: "x",
      summary: "x",
      level: "introductory",
      style: "x",
      concepts: v.concepts.map((c) => ({ id: c.slug, label: c.label, description: `${c.label}.`, role: c.role ?? "core" })),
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
      title: `Video ${v.externalId}`,
      status: "ready",
      understanding,
      model: "test",
      createdAt: new Date(Date.UTC(2026, 9, 1, 0, i)),
    });
  }
}

const vec = (dir: number[]) => [...dir, ...Array(768 - dir.length).fill(0)];
function oneHot(label: string) {
  let h = 0;
  for (const ch of label) h = (h * 31 + ch.charCodeAt(0)) % 700;
  const v = vec([]);
  v[60 + h] = 1;
  return v;
}

/** Embeds by label from a table; judges by label: `same` groups, `unsure` groups, else different. Counts every call. */
function fakeOps(opts: { vectors: Record<string, number[]>; same: string[][]; unsure?: string[][] }) {
  const calls = { embedded: 0, judged: 0 };
  const call = { model: "mock", inputTokens: 10, cachedInputTokens: 0, outputTokens: 5, searchQueries: 0 };
  const inGroup = (groups: string[][], a: string, b: string) => groups.some((g) => g.includes(a) && g.includes(b));
  const ops: CommonGroundOps = {
    embeddingModel: "mock-embedding",
    judgeModel: "mock-judge",
    promptVersion: "1.0.0",
    embed: async (ideas) => {
      calls.embedded += ideas.length;
      return { embeddings: ideas.map((i) => (opts.vectors[i.label] ? vec(opts.vectors[i.label]!) : oneHot(i.label))), model: "mock-embedding", call };
    },
    judge: async (pairs) => {
      calls.judged += pairs.length;
      return {
        verdicts: pairs.map((p) => ({
          aId: p.a.id,
          bId: p.b.id,
          by: "model" as const,
          verdict: inGroup(opts.same, p.a.label, p.b.label) ? ("same" as const) : inGroup(opts.unsure ?? [], p.a.label, p.b.label) ? ("unsure" as const) : ("different" as const),
          grain: "same" as const,
        })),
        call,
      };
    },
  };
  return { ops, calls };
}

const alerts = (tx: MapDb) => tx.select().from(schema.ownerAlerts).where(eq(schema.ownerAlerts.kind, "common-ground"));

const THREE = [
  { externalId: "vidA", concepts: [{ slug: "gd", label: "Gradient descent" }] },
  { externalId: "vidB", concepts: [{ slug: "gd", label: "Gradient Descent" }] },
  { externalId: "vidC", concepts: [{ slug: "sd", label: "Steepest descent" }] },
];
const NEAR = { "Gradient descent": [1, 0], "Gradient Descent": [1, 0], "Steepest descent": [0.98, 0.2] };

describe.skipIf(!safe || !migrated)("Reviewing Common Ground on the dev database", { timeout: 60_000 }, () => {
  it("raises one alert after the seed, keyed by the rebuild, and none for a later rebuild with nothing flagged", async () => {
    const seen = await rolledBack(async (tx) => {
      await videos(tx, THREE);
      const opts = { vectors: NEAR, same: [["Gradient descent", "Gradient Descent"]] };
      const seed = await rebuildCommonGround(tx, fakeOps(opts).ops, { seed: true });
      await rebuildCommonGround(tx, fakeOps(opts).ops);
      return { seed, alerts: await alerts(tx) };
    });
    expect(seen.alerts.map((a) => [a.key, a.message])).toEqual([[seen.seed.rebuildId, "Common Ground rebuilt: 1 Common Idea, 0 flagged for a look."]]);
  });

  it("raises one alert for a rebuild that flagged something", async () => {
    const seen = await rolledBack(async (tx) => {
      await videos(tx, [
        { externalId: "vidA", concepts: [{ slug: "gd", label: "Gradient descent" }] },
        { externalId: "vidB", concepts: [{ slug: "gd", label: "gradient descent" }] },
        { externalId: "vidC", concepts: [{ slug: "m", label: "Matrix" }] },
        { externalId: "vidD", concepts: [{ slug: "m", label: "matrix" }] },
      ]);
      // Equal labels are nominated though their embeddings sit apart: far from the centre.
      const r = await rebuildCommonGround(tx, fakeOps({ vectors: {}, same: [["Gradient descent", "gradient descent"], ["Matrix", "matrix"]] }).ops);
      return { r, alerts: await alerts(tx) };
    });
    expect(seen.r).toMatchObject({ commonIdeas: 2, flagged: 2 });
    expect(seen.alerts.map((a) => [a.key, a.message])).toEqual([[seen.r.rebuildId, "Common Ground rebuilt: 2 Common Ideas, 2 flagged for a look."]]);
  });

  it("reads each Common Idea under its centre: members with closeness and Finder record, then Almost rows strongest first", async () => {
    const review = await rolledBack(async (tx) => {
      await videos(tx, [
        ...THREE,
        { externalId: "vidD", concepts: [{ slug: "opt", label: "Optimisation step", role: "supporting" }] },
      ]);
      const opts = {
        vectors: { ...NEAR, "Optimisation step": [0.9, 0.44] },
        same: [["Gradient descent", "Gradient Descent"]],
        unsure: [["Gradient descent", "Steepest descent", "Optimisation step"]],
      };
      await rebuildCommonGround(tx, fakeOps(opts).ops, { seed: true });
      await tx.update(schema.commonGroundConcepts).set({ tried: 5, passed: 4 }).where(eq(schema.commonGroundConcepts.externalId, "vidB"));
      return loadCommonGroundReview(tx, { embeddingModel: "mock-embedding", judgeModel: "mock-judge", promptVersion: "1.0.0" });
    });
    expect(review.flagged).toEqual([]);
    expect(review.overrides).toEqual([]);
    expect(review.largest).toHaveLength(1);
    const idea = review.largest[0]!;
    expect(idea.centre).toMatchObject({ key: "vidA/gd", label: "Gradient descent", videoTitle: "Video vidA" });
    expect(idea.reasons).toEqual([]);
    expect(idea.members).toEqual([
      { key: "vidB/gd", label: "Gradient Descent", videoTitle: "Video vidB", role: "core", closeness: 1, tried: 5, passed: 4, flag: null, byYou: false },
    ]);
    expect(idea.almost.map((a) => [a.key, a.videoTitle, a.label])).toEqual([
      ["vidC/sd", "Video vidC", "Steepest descent"],
      ["vidD/opt", "Video vidD", "Optimisation step"],
    ]);
    expect(idea.almost[0]!.closeness).toBeGreaterThan(idea.almost[1]!.closeness!);
    expect(idea.yours).toEqual([]);
  });

  it("puts a flagged Common Idea under Flagged, with its reason in words", async () => {
    const review = await rolledBack(async (tx) => {
      await videos(tx, [
        { externalId: "vidA", concepts: [{ slug: "gd", label: "Gradient descent" }] },
        { externalId: "vidB", concepts: [{ slug: "gd", label: "gradient descent" }] },
      ]);
      await rebuildCommonGround(tx, fakeOps({ vectors: {}, same: [["Gradient descent", "gradient descent"]] }).ops, { seed: true });
      return loadCommonGroundReview(tx, { embeddingModel: "mock-embedding", judgeModel: "mock-judge", promptVersion: "1.0.0" });
    });
    expect(review.flagged).toHaveLength(1);
    expect(review.flagged[0]!.reasons).toEqual(["far from its centre"]);
    expect(review.flagged[0]!.members[0]).toMatchObject({ key: "vidB/gd", flag: "far from its centre", closeness: 0 });
  });

  it("Retire drops a member, stays listed by you, and it never rejoins on a later rebuild; Promote undoes it; no model calls; each action an appended row with its reason", async () => {
    const MODELS = { embeddingModel: "mock-embedding", judgeModel: "mock-judge", promptVersion: "1.0.0" };
    const seen = await rolledBack(async (tx) => {
      await videos(tx, THREE);
      const opts = { vectors: NEAR, same: [["Gradient descent", "Gradient Descent"]], unsure: [["Gradient descent", "Steepest descent"]] };
      await rebuildCommonGround(tx, fakeOps(opts).ops, { seed: true });

      await saveOwnerVerdict(tx, MODELS, { aKey: "vidA/gd", bKey: "vidB/gd", verdict: "different", reason: "Different course, different idea." });
      const retired = await loadCommonGroundReview(tx, MODELS);
      const later = fakeOps(opts);
      await rebuildCommonGround(tx, later.ops);
      const rebuilt = await loadCommonGroundReview(tx, MODELS);

      await saveOwnerVerdict(tx, MODELS, { aKey: "vidB/gd", bKey: "vidA/gd", verdict: "same", reason: "Undo." });
      const undone = await loadCommonGroundReview(tx, MODELS);

      await saveOwnerVerdict(tx, MODELS, { aKey: "vidA/gd", bKey: "vidC/sd", verdict: "same", reason: "Steepest descent is the same move." });
      const promoted = await loadCommonGroundReview(tx, MODELS);
      await saveOwnerVerdict(tx, MODELS, { aKey: "vidA/gd", bKey: "vidC/sd", verdict: "different", reason: "No, it isn't." });
      const unpromoted = await loadCommonGroundReview(tx, MODELS);

      const refused = await saveOwnerVerdict(tx, MODELS, { aKey: "vidA/gd", bKey: "vidC/sd", verdict: "same", reason: "   " }).then(
        () => null,
        (e: Error) => e.message,
      );
      const owner = await tx.select().from(schema.commonGroundVerdicts).where(eq(schema.commonGroundVerdicts.by, "owner")).orderBy(schema.commonGroundVerdicts.createdAt);
      return { retired, rebuilt, undone, promoted, unpromoted, later: later.calls, refused, owner };
    });
    // Retired: no Common Idea is left (no singletons), so the pair is listed under Your overrides.
    expect(seen.retired.largest).toEqual([]);
    expect(seen.retired.overrides.map((o) => [o.a.key, o.a.videoTitle, o.b.key, o.verdict, o.reason])).toEqual([
      ["vidA/gd", "Video vidA", "vidB/gd", "different", "Different course, different idea."],
    ]);
    expect(seen.rebuilt).toEqual(seen.retired);
    expect(seen.undone.overrides).toEqual([]);
    expect(seen.later.judged).toBe(0);

    const undone = seen.undone.largest[0]!;
    expect(undone.centre.key).toBe("vidA/gd");
    expect(undone.members.map((m) => [m.key, m.byYou])).toEqual([["vidB/gd", true]]);
    expect(undone.almost.map((a) => a.key)).toEqual(["vidC/sd"]);

    const promoted = seen.promoted.largest[0]!;
    expect(promoted.members.map((m) => [m.key, m.byYou])).toEqual([["vidB/gd", true], ["vidC/sd", true]]);
    expect(promoted.almost).toEqual([]);

    const unpromoted = seen.unpromoted.largest[0]!;
    expect(unpromoted.members.map((m) => m.key)).toEqual(["vidB/gd"]);
    expect(unpromoted.yours.map((p) => [p.key, p.verdict])).toEqual([["vidC/sd", "different"]]);
    expect(unpromoted.almost).toEqual([]);

    expect(seen.refused).toMatch(/reason/);
    expect(seen.owner.map((o) => [o.aKey, o.bKey, o.verdict, o.reason])).toEqual([
      ["vidA/gd", "vidB/gd", "different", "Different course, different idea."],
      ["vidA/gd", "vidB/gd", "same", "Undo."],
      ["vidA/gd", "vidC/sd", "same", "Steepest descent is the same move."],
      ["vidA/gd", "vidC/sd", "different", "No, it isn't."],
    ]);
  });

  it("a retired member of a larger Common Idea stays listed under it, by you, with Promote as undo", async () => {
    const MODELS = { embeddingModel: "mock-embedding", judgeModel: "mock-judge", promptVersion: "1.0.0" };
    const review = await rolledBack(async (tx) => {
      await videos(tx, [...THREE, { externalId: "vidD", concepts: [{ slug: "gd", label: "Gradient-descent" }] }]);
      const vectors = { ...NEAR, "Gradient-descent": [1, 0.1] };
      const same = [["Gradient descent", "Gradient Descent"], ["Gradient descent", "Steepest descent"], ["Gradient descent", "Gradient-descent"]];
      await rebuildCommonGround(tx, fakeOps({ vectors, same }).ops, { seed: true });
      await saveOwnerVerdict(tx, MODELS, { aKey: "vidA/gd", bKey: "vidC/sd", verdict: "different", reason: "Too loose." });
      return loadCommonGroundReview(tx, MODELS);
    });
    const idea = review.largest[0]!;
    expect(idea.centre.key).toBe("vidA/gd");
    expect(idea.members.map((m) => m.key)).toEqual(["vidB/gd", "vidD/gd"]);
    expect(idea.yours.map((p) => [p.key, p.verdict])).toEqual([["vidC/sd", "different"]]);
  });

  it("an override no longer shown under its centre (the centre moved) is listed under Your overrides until undone", async () => {
    const MODELS = { embeddingModel: "mock-embedding", judgeModel: "mock-judge", promptVersion: "1.0.0" };
    const seen = await rolledBack(async (tx) => {
      await videos(tx, THREE);
      await rebuildCommonGround(tx, fakeOps({ vectors: NEAR, same: [["Gradient descent", "Gradient Descent", "Steepest descent"]] }).ops, { seed: true });
      await saveOwnerVerdict(tx, MODELS, { aKey: "vidC/sd", bKey: "vidA/gd", verdict: "different", reason: "Too loose." });
      const moved = await loadCommonGroundReview(tx, MODELS);
      await saveOwnerVerdict(tx, MODELS, { aKey: "vidA/gd", bKey: "vidC/sd", verdict: "same", reason: "Undo." });
      const undone = await loadCommonGroundReview(tx, MODELS);
      return { moved, undone };
    });
    // vidB now has the most matches, so it is the centre, and vidA–vidC is a member pair, not a centre pair.
    expect(seen.moved.largest[0]!.centre.key).toBe("vidB/gd");
    expect(seen.moved.overrides).toEqual([
      {
        a: { key: "vidA/gd", label: "Gradient descent", videoTitle: "Video vidA" },
        b: { key: "vidC/sd", label: "Steepest descent", videoTitle: "Video vidC" },
        verdict: "different",
        reason: "Too loose.",
        at: expect.any(Date),
      },
    ]);
    // Promoted back, it is shown under the centre again, by you, and drops out of the list.
    expect(seen.undone.largest[0]!.centre.key).toBe("vidA/gd");
    expect(seen.undone.largest[0]!.members.find((m) => m.key === "vidC/sd")?.byYou).toBe(true);
    expect(seen.undone.overrides).toEqual([]);
  });
});
