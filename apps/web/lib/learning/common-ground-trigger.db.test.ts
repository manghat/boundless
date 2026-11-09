/**
 * The live rebuild trigger's lease and pair limit, against the dev database
 * only (`DEV_DATABASE_URL`), in transactions that are rolled back. Skipped when
 * it isn't set, never pointed at `DATABASE_URL`, and skipped until the Common
 * Ground migration has been applied there. Model calls are fakes.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { MapDb } from "./learner-map-store";
import type { ResourceUnderstanding } from "./schemas";
import type { CommonGroundOps } from "./common-ground-store";
import { claimRebuild, LIVE_PAIR_LIMIT, rebuildLive } from "./common-ground-trigger";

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

/** One learner holding a ready copy of each video, each teaching one concept with this label. */
async function videosTeaching(tx: MapDb, label: string, count: number) {
  const learnerId = newId("usr");
  await tx.insert(schema.user).values({ id: learnerId, name: "Test", email: `${learnerId}@example.test` });
  for (let i = 0; i < count; i++) {
    const understanding: ResourceUnderstanding = {
      oneLiner: "x",
      summary: "x",
      level: "introductory",
      style: "x",
      concepts: [{ id: "c", label, description: `${label}.`, role: "core" }],
      relations: [],
      segments: [{ start: 0, end: 60, title: "x", summary: "x", kind: "concept", conceptIds: ["c"], onScreen: null }],
      outcomeCandidates: [],
    };
    await tx.insert(schema.resources).values({
      id: newId("res"),
      learnerId,
      provider: "youtube",
      externalId: `vid${String(i).padStart(3, "0")}`,
      url: `https://youtu.be/vid${i}`,
      title: `vid${i}`,
      status: "ready",
      understanding,
      model: "test",
      createdAt: new Date(Date.UTC(2026, 9, 1, 0, i)),
    });
  }
}

/** Every label its own direction (equal labels still get nominated); every pair judged different. */
function fakeOps(opts: { failJudge?: boolean } = {}) {
  const judged: number[] = [];
  const call = { model: "mock", inputTokens: 1, cachedInputTokens: 0, outputTokens: 1, searchQueries: 0 };
  const ops: CommonGroundOps = {
    embeddingModel: "mock-embedding",
    judgeModel: "mock-judge",
    promptVersion: "1.0.0",
    embed: async (ideas) => ({ embeddings: ideas.map((_, i) => Array.from({ length: 768 }, (_, j) => (j === i % 768 ? 1 : 0))), model: "mock-embedding", call }),
    judge: async (pairs) => {
      if (opts.failJudge) throw new Error("judge down");
      judged.push(pairs.length);
      return { verdicts: pairs.map((p) => ({ aId: p.a.id, bId: p.b.id, by: "model" as const, verdict: "different" as const, grain: "same" as const })), call };
    },
  };
  return { ops, judged };
}

const minutes = (n: number) => n * 60_000;

describe.skipIf(!safe || !migrated)("the live Common Ground rebuild trigger on the dev database", { timeout: 60_000 }, () => {
  it("drops a second rebuild while a live lease exists, and goes ahead once the lease is stale", async () => {
    const seen = await rolledBack(async (tx) => {
      const t0 = new Date(Date.UTC(2026, 10, 9, 12));
      const first = await claimRebuild(tx, t0);
      const whileLive = await claimRebuild(tx, new Date(t0.getTime() + minutes(14)));
      const onceStale = await claimRebuild(tx, new Date(t0.getTime() + minutes(16)));
      const rows = await tx.select().from(schema.commonGroundRebuilds);
      return { first, whileLive, onceStale, rows };
    });
    expect(seen.first).toEqual(expect.any(String));
    expect(seen.whileLive).toBeNull();
    expect(seen.onceStale).toEqual(expect.any(String));
    expect(seen.onceStale).not.toBe(seen.first);
    // The dead rebuild is marked failed; only the new one runs.
    expect(Object.fromEntries(seen.rows.map((r) => [r.id, r.status]))).toEqual({ [seen.first!]: "failed", [seen.onceStale!]: "running" });
  });

  it("a live rebuild judges at most 200 new pairs, and the next one picks up the rest", async () => {
    const seen = await rolledBack(async (tx) => {
      // 22 videos teaching one label: 231 nominated pairs.
      await videosTeaching(tx, "Gradient descent", 22);
      const first = fakeOps();
      const a = await rebuildLive(tx, first.ops);
      const second = fakeOps();
      const b = await rebuildLive(tx, second.ops);
      return { a, b, first: first.judged, second: second.judged };
    });
    expect(LIVE_PAIR_LIMIT).toBe(200);
    expect(seen.a).toMatchObject({ pairsJudged: 200, pairsLeft: 31 });
    expect(seen.first.reduce((s, n) => s + n, 0)).toBe(200);
    expect(seen.b).toMatchObject({ pairsJudged: 31, pairsLeft: 0 });
  });

  it("a rebuild that throws marks its row failed and frees the lease", async () => {
    const seen = await rolledBack(async (tx) => {
      await videosTeaching(tx, "Gradient descent", 2);
      const failed = await rebuildLive(tx, fakeOps({ failJudge: true }).ops).catch((e: Error) => e.message);
      const rows = await tx.select().from(schema.commonGroundRebuilds);
      const next = await claimRebuild(tx);
      await tx.delete(schema.commonGroundRebuilds).where(eq(schema.commonGroundRebuilds.id, next ?? ""));
      return { failed, rows, next };
    });
    expect(seen.failed).toBe("judge down");
    expect(seen.rows).toEqual([expect.objectContaining({ status: "failed", error: "judge down" })]);
    expect(seen.next).toEqual(expect.any(String));
  });
});
