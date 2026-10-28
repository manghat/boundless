/**
 * Database-backed checks for the learner's Same Idea verdicts, against the
 * dev database only (`DEV_DATABASE_URL`), in transactions that are rolled
 * back. Skipped when it isn't set; never pointed at `DATABASE_URL`.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { storeIdentityWrite } from "./checkpoint";
import { writeSameIdeaVerdicts } from "./learner-map";
import { regionOf, sameIdeaOf } from "./learner-map-read";
import { loadLearnerMapView, type MapDb } from "./learner-map-store";
import { judgeSameIdea, loadIdentityState } from "./same-idea-store";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 2, prepare: false, onnotice: () => {} }) : null;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

async function rolledBack<T>(fn: (tx: MapDb) => Promise<T>): Promise<T> {
  const db = drizzle(sql!, { schema });
  let out: T | undefined;
  await db
    .transaction(async (tx) => {
      out = await fn(tx);
      throw new Rollback();
    })
    .catch((e) => {
      if (!(e instanceof Rollback)) throw e;
    });
  return out!;
}

/** Two outcomes, each with one idea the model was unsure were the same: "Sigmoid" (engaged) and "Logistic function" (not yet). */
async function seed(tx: MapDb) {
  const learnerId = newId("usr");
  await tx.insert(schema.user).values({ id: learnerId, name: "Test", email: `${learnerId}@example.test` });
  const ids = { sigmoid: newId("con"), logistic: newId("con"), outA: newId("out"), outB: newId("out") };
  for (const [id, label] of [
    [ids.outA, "Read a forward pass"],
    [ids.outB, "Fit a logistic regression"],
  ] as const) {
    await tx.insert(schema.outcomes).values({ id, learnerId, label, calibration: { familiarity: "new", intent: "curious", path: "thorough" }, mapNodes: [], mapEdges: [] });
  }
  for (const [id, key, label, outcomeId] of [
    [ids.sigmoid, "sigmoid", "Sigmoid", ids.outA],
    [ids.logistic, "logistic-fn", "Logistic function", ids.outB],
  ] as const) {
    await tx.insert(schema.learnerConcepts).values({ id, learnerId, key, label, definition: null, source: { kind: "migration", outcomeId, nodeId: key } });
    await tx.insert(schema.outcomeConcepts).values({ id: newId("lnk"), outcomeId, conceptId: id, role: "core", coverage: "covered", wording: label, bloom: "understand" });
  }
  await tx.insert(schema.progressStates).values({ id: newId("pst"), learnerId, conceptId: ids.sigmoid, state: "engaged", outcomeId: ids.outA });
  const state = await loadIdentityState(tx, learnerId);
  await storeIdentityWrite(tx, learnerId, writeSameIdeaVerdicts(state, [{ aId: ids.logistic, bId: ids.sigmoid, by: "model", verdict: "same", grain: "same" }], "2026-10-01T00:00:00.000Z"));
  return { learnerId, ...ids };
}

const at = (minute: number) => new Date(Date.UTC(2026, 9, 2, 0, minute));

describe.skipIf(!safe)("Same Idea verdicts on the dev database", { timeout: 60_000 }, () => {
  it("links a narrower idea part-of the broader one instead of merging them, once", async () => {
    const seen = await rolledBack(async (tx) => {
      const s = await seed(tx);
      const verdict = { aId: s.sigmoid, bId: s.logistic, by: "model" as const, verdict: "same" as const, grain: "a-narrower" as const };
      for (const _ of [1, 2]) await storeIdentityWrite(tx, s.learnerId, writeSameIdeaVerdicts(await loadIdentityState(tx, s.learnerId), [verdict], at(1).toISOString()));
      const view = await loadLearnerMapView(tx, s.learnerId);
      return { edges: view.edges.map((e) => [e.fromConceptId === s.sigmoid, e.toConceptId === s.logistic, e.type]), merged: view.merged?.length ?? 0 };
    });
    expect(seen).toEqual({ edges: [[true, true, "part-of"]], merged: 0 });
  });

  it("never merges differing Progress States on the model's word: the pair waits as a Stack on both", async () => {
    const seen = await rolledBack(async (tx) => {
      const s = await seed(tx);
      const view = await loadLearnerMapView(tx, s.learnerId);
      return { concepts: view.concepts.length, offers: sameIdeaOf(view), s };
    });
    expect(seen.concepts).toBe(2);
    expect(seen.offers[seen.s.sigmoid]?.map((o) => [o.kind, o.with.conceptId])).toEqual([["stack", seen.s.logistic]]);
    expect(seen.offers[seen.s.logistic]?.map((o) => [o.kind, o.with.conceptId])).toEqual([["stack", seen.s.sigmoid]]);
  });

  it("merges on the learner's Same idea, keeping the further state, and undoing reads the map exactly as before", async () => {
    const seen = await rolledBack(async (tx) => {
      const s = await seed(tx);
      const region = async () => regionOf(await loadLearnerMapView(tx, s.learnerId), { id: s.outB, label: "Fit a logistic regression", plans: [] });
      const before = await loadLearnerMapView(tx, s.learnerId);
      const beforeRegion = await region();
      await judgeSameIdea(tx, s.learnerId, { aId: s.logistic, bId: s.sigmoid, verdict: "same" }, at(1));
      const merged = await loadLearnerMapView(tx, s.learnerId);
      const mergedRegion = await region();
      await judgeSameIdea(tx, s.learnerId, { aId: s.logistic, bId: s.sigmoid, verdict: "unsure" }, at(2));
      return { s, before, beforeRegion, merged, mergedRegion, after: await loadLearnerMapView(tx, s.learnerId), afterRegion: await region() };
    });
    expect(seen.merged.concepts.map((c) => c.id)).toEqual([seen.s.sigmoid]);
    expect(seen.mergedRegion.nodes.map((n) => [n.id, seen.mergedRegion.progress[n.id]?.state])).toEqual([
      ["goal", undefined],
      ["sigmoid", "engaged"],
    ]);
    expect(sameIdeaOf(seen.merged)[seen.s.sigmoid]).toEqual([
      { kind: "merged", pair: [seen.s.logistic, seen.s.sigmoid], by: "learner", with: { conceptId: seen.s.logistic, label: "Logistic function" } },
    ]);
    expect(seen.after).toEqual(seen.before);
    expect(seen.afterRegion).toEqual(seen.beforeRegion);
  });

  it("keeps the learner's Not the same over a later model Same Idea", async () => {
    const seen = await rolledBack(async (tx) => {
      const s = await seed(tx);
      await tx.update(schema.progressStates).set({ state: "not-yet" }).where(eq(schema.progressStates.learnerId, s.learnerId));
      await judgeSameIdea(tx, s.learnerId, { aId: s.sigmoid, bId: s.logistic, verdict: "different" }, at(1));
      const state = await loadIdentityState(tx, s.learnerId);
      await storeIdentityWrite(tx, s.learnerId, writeSameIdeaVerdicts(state, [{ aId: s.logistic, bId: s.sigmoid, by: "model", verdict: "same", grain: "same" }], at(2).toISOString()));
      const view = await loadLearnerMapView(tx, s.learnerId);
      return { concepts: view.concepts.length, offers: sameIdeaOf(view) };
    });
    expect(seen).toEqual({ concepts: 2, offers: {} });
  });

  it("refuses a pair that isn't both the learner's", async () => {
    const seen = await rolledBack(async (tx) => {
      const s = await seed(tx);
      return judgeSameIdea(tx, s.learnerId, { aId: s.sigmoid, bId: "con_someone_else", verdict: "same" });
    });
    expect(seen).toBeNull();
  });
});
