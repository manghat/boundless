/**
 * Lazy Fact backfill against the dev database only (`DEV_DATABASE_URL`),
 * inside a transaction that is rolled back. Skipped when it isn't set; never
 * pointed at `DATABASE_URL`. The extraction is a stand-in: no model calls.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { and, eq } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it, vi } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { sampleFacts, sampleUnderstanding, sampleUnderstandingWithFacts, sampleVideoId } from "./fixtures";
import { ensureFacts, type ExtractFacts } from "./facts-store";
import type { MapDb } from "./learner-map-store";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 1, prepare: false }) : null;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

const stand_in = () =>
  vi.fn<ExtractFacts>(async () => ({
    extraction: { segments: Object.entries(sampleFacts).map(([index, s]) => ({ index: Number(index), ...s })) },
    call: { model: "gemini-3.8-flash", inputTokens: 100_000, cachedInputTokens: 0, outputTokens: 2_000, searchQueries: 0 },
  }));

/** Run `body` in a rolled-back transaction with a learner who imported the sample video before Facts existed. */
async function withOldVideo(body: (tx: MapDb, newLearner: () => Promise<{ learnerId: string; resourceId: string }>) => Promise<void>) {
  const db = drizzle(sql!, { schema });
  await db
    .transaction(async (tx) => {
      const newLearner = async () => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "Test", email: `${learnerId}@example.test` });
        const resourceId = newId("res");
        await tx.insert(schema.resources).values({
          id: resourceId,
          learnerId,
          provider: "youtube",
          externalId: sampleVideoId,
          url: "https://youtu.be/x",
          title: "t",
          status: "ready",
          understanding: sampleUnderstanding,
        });
        return { learnerId, resourceId };
      };
      await body(tx, newLearner);
      throw new Rollback();
    })
    .catch((e) => {
      if (!(e instanceof Rollback)) throw e;
    });
}

const factKeys = async (tx: MapDb, learnerId: string) =>
  (await tx.select().from(schema.learnerFacts).where(eq(schema.learnerFacts.learnerId, learnerId))).map((f) => f.key).sort();

describe.skipIf(!safe)("lazy Facts for an old understanding, on the dev database", () => {
  it("an old understanding gains Facts on first need, once, and they land in the learner's map", async () => {
    await withOldVideo(async (tx, newLearner) => {
      const { learnerId, resourceId } = await newLearner();
      const extract = stand_in();

      const first = await ensureFacts(tx, learnerId, resourceId, extract);
      const again = await ensureFacts(tx, learnerId, resourceId, extract);

      expect(extract).toHaveBeenCalledTimes(1);
      expect(first).toEqual(sampleUnderstandingWithFacts);
      expect(again).toEqual(sampleUnderstandingWithFacts);
      const [row] = await tx.select().from(schema.resources).where(eq(schema.resources.id, resourceId));
      expect(row!.understanding).toEqual(sampleUnderstandingWithFacts);
      expect(await factKeys(tx, learnerId)).toHaveLength(8);
      expect(await tx.select().from(schema.factChains).where(eq(schema.factChains.learnerId, learnerId))).toHaveLength(2);
    });
  }, 60_000);

  it("records what the extraction cost in tokens, against the video", async () => {
    await withOldVideo(async (tx, newLearner) => {
      const { learnerId, resourceId } = await newLearner();
      await ensureFacts(tx, learnerId, resourceId, stand_in());
      const events = await tx
        .select()
        .from(schema.learningEvents)
        .where(and(eq(schema.learningEvents.learnerId, learnerId), eq(schema.learningEvents.type, "FactsExtracted")));
      expect(events.map((e) => e.payload)).toEqual([
        expect.objectContaining({ resourceId, externalId: sampleVideoId, facts: 8, chains: 2, inputTokens: 100_000, outputTokens: 2_000, model: "gemini-3.8-flash", estimatedCostUsd: expect.any(Number) }),
      ]);
    });
  }, 60_000);

  it("every learner on the same video gets the same Facts from one extraction, even asking at once", async () => {
    await withOldVideo(async (tx, newLearner) => {
      const a = await newLearner();
      const b = await newLearner();
      const extract = stand_in();

      await Promise.all([ensureFacts(tx, a.learnerId, a.resourceId, extract), ensureFacts(tx, b.learnerId, b.resourceId, extract)]);
      const c = await newLearner();
      const third = await ensureFacts(tx, c.learnerId, c.resourceId, extract);

      expect(extract).toHaveBeenCalledTimes(1);
      expect(third).toEqual(sampleUnderstandingWithFacts);
      const keys = await factKeys(tx, a.learnerId);
      expect(keys).toHaveLength(8);
      expect(await factKeys(tx, b.learnerId)).toEqual(keys);
      expect(await factKeys(tx, c.learnerId)).toEqual(keys);
    });
  }, 60_000);

  it("leaves an understanding that already has Facts alone", async () => {
    await withOldVideo(async (tx, newLearner) => {
      const { learnerId, resourceId } = await newLearner();
      await tx.update(schema.resources).set({ understanding: sampleUnderstandingWithFacts }).where(eq(schema.resources.id, resourceId));
      const extract = stand_in();
      expect(await ensureFacts(tx, learnerId, resourceId, extract)).toEqual(sampleUnderstandingWithFacts);
      expect(extract).not.toHaveBeenCalled();
    });
  }, 60_000);
});
