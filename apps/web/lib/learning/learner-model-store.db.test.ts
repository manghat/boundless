/**
 * Loading the learner model from the Learning Map, against the dev database
 * only (`DEV_DATABASE_URL`), in transactions that are rolled back. Skipped
 * when it isn't set; never pointed at `DATABASE_URL`.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { MapDb } from "./learner-map-store";
import { landedConceptKeys, loadFactModels, loadUntangleFactModels } from "./learner-model-store";
import type { TeachingAngle, Verdict } from "./schemas";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 1, prepare: false, onnotice: () => {} }) : null;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

async function rolledBack(body: (tx: MapDb) => Promise<void>) {
  await drizzle(sql!, { schema })
    .transaction(async (tx) => {
      await body(tx);
      throw new Rollback();
    })
    .catch((e) => {
      if (!(e instanceof Rollback)) throw e;
    });
}

const source = { kind: "migration" as const, outcomeId: "x", nodeId: "x" };

async function learner(tx: MapDb) {
  const id = newId("usr");
  await tx.insert(schema.user).values({ id, name: "T", email: `${id}@example.test` });
  return id;
}

async function concept(tx: MapDb, learnerId: string, key: string) {
  const id = newId("con");
  await tx.insert(schema.learnerConcepts).values({ id, learnerId, key, label: key, definition: null, source });
  return id;
}

async function fact(tx: MapDb, learnerId: string, conceptId: string, key: string) {
  const id = newId("fct");
  await tx.insert(schema.learnerFacts).values({ id, learnerId, conceptId, key, statement: key, source });
  return id;
}

let clock = Date.parse("2026-10-01T00:00:00Z");
async function evidence(tx: MapDb, learnerId: string, factId: string, verdict: Verdict, extra: { misconception?: string; diagnostic?: boolean; angle?: TeachingAngle; movedOn?: boolean; sessionId?: string } = {}) {
  clock += 60_000;
  await tx.insert(schema.factEvidence).values({
    id: newId("fev"),
    learnerId,
    factId,
    outcomeId: null,
    sessionId: extra.sessionId ?? newId("unt"),
    mode: extra.diagnostic ? "discrimination" : "recall",
    verdict,
    recent: true,
    cameToMindUnprompted: false,
    diagnostic: !!extra.diagnostic,
    misconception: extra.misconception ?? null,
    angle: extra.angle ?? null,
    movedOn: !!extra.movedOn,
    createdAt: new Date(clock),
  });
}

async function alias(tx: MapDb, learnerId: string, kind: "concept" | "fact", aliasId: string, canonicalId: string) {
  await tx.insert(schema.mapAliases).values({ id: newId("als"), learnerId, kind, aliasId, canonicalId });
}

describe.skipIf(!safe)("the learner model, loaded from the Learning Map", { timeout: 60_000 }, () => {
  it("reads each asked-for Fact from its evidence across every session, latest first to decide", async () => {
    await rolledBack(async (tx) => {
      const me = await learner(tx);
      const slope = await concept(tx, me, "slope");
      const [landed, shaky, quiet, edgeOnly] = await Promise.all(["a", "b", "c", "d"].map((k) => fact(tx, me, slope, k)));
      await evidence(tx, me, landed!, "partly", { misconception: "rise is the slope" });
      await evidence(tx, me, landed!, "it");
      await evidence(tx, me, shaky!, "notquite", { misconception: "rise is the slope" });
      await evidence(tx, me, edgeOnly!, "it", { diagnostic: true });

      const models = await loadFactModels(tx, me, { factIds: [landed!, shaky!, quiet!, edgeOnly!] });
      const by = new Map(models.map((m) => [m.factId, m]));
      expect(by.get(landed!)).toMatchObject({ grasp: "landed", openWrongIdeas: [], conceptId: slope, checks: 2 });
      expect(by.get(shaky!)).toMatchObject({ grasp: "shaky", openWrongIdeas: ["rise is the slope"] });
      // On the map with nothing answered yet: met. An Edge Finding answer alone never lands it.
      expect(by.get(quiet!)?.grasp).toBe("met");
      expect(by.get(edgeOnly!)?.grasp).toBe("met");
    });
  });

  it("carries the angles already tried, and Move on anyway as shaky, across sessions", async () => {
    await rolledBack(async (tx) => {
      const me = await learner(tx);
      const slope = await concept(tx, me, "slope");
      const [retaught, passed] = await Promise.all(["a", "b"].map((k) => fact(tx, me, slope, k)));
      await evidence(tx, me, retaught!, "partly");
      await evidence(tx, me, retaught!, "notquite", { angle: "worked-example" });
      await evidence(tx, me, retaught!, "partly", { angle: "picture" });
      await evidence(tx, me, passed!, "edge", { movedOn: true });

      const by = new Map((await loadFactModels(tx, me, { factIds: [retaught!, passed!] })).map((m) => [m.factId, m]));
      expect(by.get(retaught!)).toMatchObject({ grasp: "shaky", anglesTried: ["worked-example", "picture"], checks: 3 });
      // Moving on is no check: shaky, with nothing answered.
      expect(by.get(passed!)).toMatchObject({ grasp: "shaky", checks: 0 });
    });
  });

  it("names the concepts whose Facts have landed, in any outcome, for a detour to skip", async () => {
    await rolledBack(async (tx) => {
      const me = await learner(tx);
      const ratios = await concept(tx, me, "ratios");
      const slope = await concept(tx, me, "slope");
      await concept(tx, me, "limits");
      await evidence(tx, me, await fact(tx, me, ratios, "a"), "it");
      await evidence(tx, me, await fact(tx, me, slope, "b"), "it");
      await evidence(tx, me, await fact(tx, me, slope, "c"), "notquite");
      // Landed: every Fact checked under it landed. Shaky anywhere, or nothing checked, is not.
      expect(await landedConceptKeys(tx, me, ["ratios", "slope", "limits", "unknown"])).toEqual(["ratios"]);
    });
  });

  it("never reads another learner's evidence, nor Facts it wasn't asked for", async () => {
    await rolledBack(async (tx) => {
      const me = await learner(tx);
      const other = await learner(tx);
      const mine = await fact(tx, me, await concept(tx, me, "slope"), "a");
      const not = await fact(tx, me, await concept(tx, me, "limit"), "b");
      const theirs = await fact(tx, other, await concept(tx, other, "slope"), "a");
      await evidence(tx, other, theirs, "it");
      const models = await loadFactModels(tx, me, { factIds: [mine, theirs] });
      expect(models.map((m) => [m.factId, m.grasp])).toEqual([[mine, "met"]]);
      expect(models.some((m) => m.factId === not)).toBe(false);
    });
  });

  it("asked by concept, reads every Fact under it and under concepts merged into it as Same Idea", async () => {
    await rolledBack(async (tx) => {
      const me = await learner(tx);
      const slope = await concept(tx, me, "slope");
      const gradient = await concept(tx, me, "gradient");
      await alias(tx, me, "concept", gradient, slope);
      const a = await fact(tx, me, slope, "a");
      const b = await fact(tx, me, gradient, "b");
      await evidence(tx, me, b, "it");

      for (const asked of [slope, gradient]) {
        const models = await loadFactModels(tx, me, { conceptIds: [asked] });
        expect(models.map((m) => [m.factId, m.conceptId, m.grasp]).sort()).toEqual(
          [
            [a, slope, "met"],
            [b, slope, "landed"],
          ].sort(),
        );
      }
    });
  });

  it("reads an Untangle's Route Facts by slug from everything outside this session: other sessions, practice, merges", async () => {
    await rolledBack(async (tx) => {
      const me = await learner(tx);
      const slope = await concept(tx, me, "slope");
      const untangleId = newId("unt");
      const a = await fact(tx, me, slope, `untangle/${untangleId}/a`);
      const b = await fact(tx, me, slope, `untangle/${untangleId}/b`);
      const elsewhere = await fact(tx, me, slope, "elsewhere");
      await alias(tx, me, "fact", b, elsewhere);
      // This session's own check is already in its state: left out, so it isn't counted twice.
      await evidence(tx, me, a, "partly", { sessionId: untangleId });
      await evidence(tx, me, a, "notquite", { angle: "picture", sessionId: newId("prc") });
      await evidence(tx, me, elsewhere, "it");

      const models = await loadUntangleFactModels(tx, me, untangleId, ["a", "b", "never-kept"]);
      expect(models.get("a")).toMatchObject({ fact: "a", grasp: "shaky", anglesTried: ["picture"], checks: 1 });
      expect(models.get("b")).toMatchObject({ fact: "b", grasp: "landed" });
      expect(models.has("never-kept")).toBe(false);
    });
  });

  it("a Fact merged into another reads as it: its evidence counts there", async () => {
    await rolledBack(async (tx) => {
      const me = await learner(tx);
      const slope = await concept(tx, me, "slope");
      const kept = await fact(tx, me, slope, "kept");
      const merged = await fact(tx, me, slope, "merged");
      await alias(tx, me, "fact", merged, kept);
      await evidence(tx, me, kept, "partly");
      await evidence(tx, me, merged, "it");
      const models = await loadFactModels(tx, me, { factIds: [merged] });
      expect(models.map((m) => [m.factId, m.grasp])).toEqual([[kept, "landed"]]);
    });
  });
});
