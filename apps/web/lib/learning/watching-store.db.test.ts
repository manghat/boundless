/**
 * Watched marks against the dev database only (`DEV_DATABASE_URL`), inside a
 * transaction that is rolled back. Skipped when it isn't set; never pointed at
 * `DATABASE_URL`.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { sampleUnderstandingWithFacts, sampleVideoId } from "./fixtures";
import { writeToLearnerMap, type MapDb } from "./learner-map-store";
import { leaveWatchedMarks, loadMetFactIds, loadWatchedMarks } from "./watching-store";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 1, prepare: false }) : null;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

async function withWatcher(body: (tx: MapDb, learnerId: string, resourceId: string) => Promise<void>) {
  const db = drizzle(sql!, { schema });
  await db
    .transaction(async (tx) => {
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
        understanding: sampleUnderstandingWithFacts,
      });
      await writeToLearnerMap(tx, learnerId, { kind: "video-understanding", resourceId, externalId: sampleVideoId, understanding: sampleUnderstandingWithFacts });
      await body(tx, learnerId, resourceId);
      throw new Rollback();
    })
    .catch((e) => {
      if (!(e instanceof Rollback)) throw e;
    });
}

describe.skipIf(!safe)("watched marks in the database", () => {
  it("leaves marks once per watched segment, makes its Facts met, and never touches Progress State", async () => {
    await withWatcher(async (tx, learnerId, resourceId) => {
      const segments = sampleUnderstandingWithFacts.segments;
      // Segment 4 (614–756) watched through.
      const first = await leaveWatchedMarks(tx, learnerId, { resourceId, segments, coverage: [[614, 756]] });
      expect(first).toHaveLength(2);
      const again = await leaveWatchedMarks(tx, learnerId, { resourceId, segments, coverage: [[614, 756]] });
      expect(again).toEqual([]);
      expect(await loadWatchedMarks(tx, learnerId)).toHaveLength(2);

      const met = await loadMetFactIds(tx, learnerId);
      const facts = await tx.select().from(schema.learnerFacts).where(eq(schema.learnerFacts.learnerId, learnerId));
      const metKeys = facts.filter((f) => met.has(f.id)).map((f) => f.key.split("/")[1]).sort();
      expect(metKeys).toEqual(["activation-is-sigmoid-of-sum-plus-bias", "bias-shifts-the-threshold", "sigmoid-squashes-into-zero-one", "weighted-sum-can-be-any-number"]);

      expect(await tx.select().from(schema.progressStates).where(eq(schema.progressStates.learnerId, learnerId))).toEqual([]);
    });
  }, 60_000);
});
