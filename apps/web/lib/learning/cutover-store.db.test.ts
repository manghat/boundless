/**
 * The cutover on the dev database only (`DEV_DATABASE_URL`), inside a
 * transaction that is rolled back. Skipped when it isn't set; never pointed
 * at `DATABASE_URL`.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { runCutover } from "./cutover-store";
import { samplePlan, sampleUnderstanding, sampleVideoId } from "./fixtures";
import type { MapDb } from "./learner-map-store";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 1, prepare: false, onnotice: () => {} }) : null;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

async function rolledBack(fn: (tx: MapDb) => Promise<void>) {
  const db = drizzle(sql!, { schema });
  await db
    .transaction(async (tx) => {
      await fn(tx);
      throw new Rollback();
    })
    .catch((e) => {
      if (!(e instanceof Rollback)) throw e;
    });
}

/** A learner with one planned outcome, part of the video watched, one concept demonstrated and followed up. */
async function seedLearner(tx: MapDb) {
  const learnerId = newId("usr");
  const at = new Date("2026-09-01T10:00:00.000Z");
  await tx.insert(schema.user).values({ id: learnerId, name: "Test", email: `${learnerId}@example.test` });
  const resourceId = newId("res");
  await tx.insert(schema.resources).values({ id: resourceId, learnerId, provider: "youtube", externalId: sampleVideoId, url: "https://youtu.be/x", title: "t", status: "ready", understanding: sampleUnderstanding });
  const outcomeId = newId("out");
  await tx.insert(schema.outcomes).values({
    id: outcomeId,
    learnerId,
    label: "Explain a forward pass",
    calibration: { familiarity: "new", intent: "curious", path: "thorough" },
    mapNodes: samplePlan.map.nodes,
    mapEdges: samplePlan.map.edges,
    progress: {
      "pixel-to-digit-forward-pass": { state: "engaged", evidenceIds: [], updatedAt: at.toISOString() },
      "activation-bias": { state: "demonstrated", evidenceIds: [], updatedAt: at.toISOString() },
    },
  });
  await tx.insert(schema.attachments).values({ id: newId("att"), outcomeId, resourceId, plan: samplePlan, coverage: [[481, 866]] });
  await tx.insert(schema.conceptLedger).values({ id: newId("led"), learnerId, conceptId: "activation-bias", label: "Bias", state: "demonstrated", outcomeId, reachedAt: at });
  await tx.insert(schema.followUps).values({ id: newId("fup"), learnerId, outcomeId, nodeId: "activation-bias", round: 1, dueAt: new Date("2026-09-04T10:00:00.000Z") });
  return learnerId;
}

describe.skipIf(!safe)("cutover on the dev database", () => {
  it("writes the new records, keeps every held concept and the old columns, and a rerun adds nothing", async () => {
    await rolledBack(async (tx) => {
      const learnerId = await seedLearner(tx);

      const dry = await runCutover(tx, { learnerIds: [learnerId] });
      const first = await runCutover(tx, { learnerIds: [learnerId], apply: true });
      // A dry run leaves nothing behind: the real run then writes the same.
      expect(first.written).toEqual(dry.written);
      // 10 video concepts + 4 only the map names; 6 prerequisite/part-of edges; 8 non-goal links;
      // segments 3–5 watched: 5 marks; 1 held concept; 1 followed-up fact and its due date; the goal's history.
      expect(first.written).toEqual({ concepts: 14, edges: 6, links: 8, facts: 1, progress: 1, watched: 5, dueDates: 1, goalHistory: 1 });
      expect(first.held).toEqual({ ledger: 1, survived: 1, missing: [] });
      expect(first.oldColumnsUntouched).toBe(true);

      const again = await runCutover(tx, { learnerIds: [learnerId], apply: true });
      expect(again.written).toEqual({ concepts: 0, edges: 0, links: 0, facts: 0, progress: 0, watched: 0, dueDates: 0, goalHistory: 0 });
      expect(again.totals).toEqual(first.totals);
      expect(again.held.missing).toEqual([]);
    });
  }, 120_000);
});
