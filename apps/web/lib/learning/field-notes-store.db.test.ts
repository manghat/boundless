import { eq } from "drizzle-orm";
/**
 * Gathering Field Notes from the Learning Map, against the dev database only
 * (`DEV_DATABASE_URL`), in transactions that are rolled back. Skipped when it
 * isn't set; never pointed at `DATABASE_URL`.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { hasFieldNotes, readFieldNotes } from "./field-notes-store";
import { regionOf } from "./learner-map-read";
import { loadLearnerMapView, type MapDb } from "./learner-map-store";
import type { LinkRole } from "./learner-map";
import type { Verdict } from "./schemas";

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

async function outcome(tx: MapDb, learnerId: string) {
  const id = newId("out");
  await tx.insert(schema.outcomes).values({ id, learnerId, label: "Explain attention", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
  return id;
}

async function concept(tx: MapDb, learnerId: string, key: string, definition: string | null = null) {
  const id = newId("con");
  await tx.insert(schema.learnerConcepts).values({ id, learnerId, key, label: key, definition, source });
  return id;
}

async function link(tx: MapDb, outcomeId: string, conceptId: string, role: LinkRole = "core") {
  await tx.insert(schema.outcomeConcepts).values({ id: newId("ocl"), outcomeId, conceptId, role, coverage: "covered", wording: "how it matters", bloom: "understand" });
}

let clock = Date.parse("2026-10-01T00:00:00Z");
const tick = () => new Date((clock += 60_000));

async function fact(tx: MapDb, learnerId: string, conceptId: string, key: string) {
  const id = newId("fct");
  await tx.insert(schema.learnerFacts).values({ id, learnerId, conceptId, key, statement: `${key} is so`, source, createdAt: tick() });
  return id;
}

async function evidence(tx: MapDb, learnerId: string, factId: string, verdict: Verdict, outcomeId: string | null = null) {
  await tx.insert(schema.factEvidence).values({
    id: newId("fev"),
    learnerId,
    factId,
    outcomeId,
    sessionId: newId("unt"),
    mode: "recall",
    verdict,
    recent: true,
    cameToMindUnprompted: false,
    diagnostic: false,
    misconception: null,
    angle: null,
    movedOn: false,
    createdAt: tick(),
  });
}

async function chain(tx: MapDb, learnerId: string, premiseFactIds: string[], conclusionFactId: string) {
  await tx.insert(schema.factChains).values({ id: newId("chn"), learnerId, premiseFactIds, conclusionFactId, source });
}

async function alias(tx: MapDb, learnerId: string, kind: "concept" | "fact", aliasId: string, canonicalId: string) {
  await tx.insert(schema.mapAliases).values({ id: newId("als"), learnerId, kind, aliasId, canonicalId });
}

/** Field Notes through the real region read, as the workspace and the page reach them. */
async function notes(tx: MapDb, learnerId: string, outcomeId: string) {
  const region = regionOf(await loadLearnerMapView(tx, learnerId), { id: outcomeId, label: "Explain attention", plans: [] });
  const out = await readFieldNotes(tx, learnerId, region);
  // The workspace's cheaper question always agrees with the page.
  expect(await hasFieldNotes(tx, learnerId, region)).toBe(out.concepts.length > 0);
  return out;
}

const shown = (out: Awaited<ReturnType<typeof notes>>) => out.concepts.map((c) => [c.key, c.facts.map((f) => f.statement)]);

describe.skipIf(!safe)("Field Notes, gathered from the Learning Map", { timeout: 60_000 }, () => {
  it("is empty for a region with no concepts, or with nothing landed", async () => {
    await rolledBack(async (tx) => {
      const me = await learner(tx);
      const bare = await outcome(tx, me);
      expect(await notes(tx, me, bare)).toEqual({ concepts: [] });

      const attending = await outcome(tx, me);
      const slope = await concept(tx, me, "slope");
      await link(tx, attending, slope);
      await evidence(tx, me, await fact(tx, me, slope, "shaky"), "notquite");
      await fact(tx, me, slope, "met");
      expect(await notes(tx, me, attending)).toEqual({ concepts: [] });
    });
  });

  it("shows landed Facts with the concept's key and definition, and drops one a later check leaves shaky", async () => {
    await rolledBack(async (tx) => {
      const me = await learner(tx);
      const o = await outcome(tx, me);
      const slope = await concept(tx, me, "slope", "How steep a line is.");
      await link(tx, o, slope);
      const held = await fact(tx, me, slope, "held");
      const lost = await fact(tx, me, slope, "lost");
      await evidence(tx, me, held, "it");
      await evidence(tx, me, lost, "it");
      await evidence(tx, me, lost, "notquite");

      const out = await notes(tx, me, o);
      expect(out.concepts).toEqual([{ conceptId: slope, key: "slope", label: "slope", nutshell: null, definition: "How steep a line is.", facts: [{ factId: held, statement: "held is so" }] }]);
    });
  });

  it("reads the Grounding a taught Fact carried from its Route Fact", async () => {
    await rolledBack(async (tx) => {
      const me = await learner(tx);
      const o = await outcome(tx, me);
      const slope = await concept(tx, me, "slope");
      await link(tx, o, slope);
      const page = { url: "https://example.org/a", title: "A" };
      const held = await fact(tx, me, slope, "held");
      await tx.update(schema.learnerFacts).set({ source: { kind: "untangle-step", untangleId: "unt_1", stopKey: "slope", factSlug: "held", grounding: page } }).where(eq(schema.learnerFacts.id, held));
      await evidence(tx, me, held, "it");

      const out = await notes(tx, me, o);
      expect(out.concepts[0]!.facts).toEqual([{ factId: held, statement: "held is so", grounding: page }]);
    });
  });

  it("counts a Fact landed in another outcome, and leaves out concepts outside the region", async () => {
    await rolledBack(async (tx) => {
      const me = await learner(tx);
      const here = await outcome(tx, me);
      const elsewhere = await outcome(tx, me);
      const shared = await concept(tx, me, "shared");
      const notHere = await concept(tx, me, "not-here");
      await link(tx, here, shared);
      await link(tx, elsewhere, shared);
      await link(tx, elsewhere, notHere);
      await evidence(tx, me, await fact(tx, me, shared, "a"), "it", elsewhere);
      await evidence(tx, me, await fact(tx, me, notHere, "b"), "it", elsewhere);

      expect(shown(await notes(tx, me, here))).toEqual([["shared", ["a is so"]]]);
    });
  });

  it("shows a merged Fact once, as its canonical Fact, with the merged Fact's evidence counting there", async () => {
    await rolledBack(async (tx) => {
      const me = await learner(tx);
      const o = await outcome(tx, me);
      const slope = await concept(tx, me, "slope");
      await link(tx, o, slope);
      const kept = await fact(tx, me, slope, "kept");
      const merged = await fact(tx, me, slope, "merged");
      await alias(tx, me, "fact", merged, kept);
      await evidence(tx, me, merged, "it");

      expect(shown(await notes(tx, me, o))).toEqual([["slope", ["kept is so"]]]);
    });
  });

  it("reads a merged concept as its canonical: one section, holding the Facts of both", async () => {
    await rolledBack(async (tx) => {
      const me = await learner(tx);
      const o = await outcome(tx, me);
      const slope = await concept(tx, me, "slope");
      const gradient = await concept(tx, me, "gradient");
      await link(tx, o, slope);
      await link(tx, o, gradient);
      await alias(tx, me, "concept", gradient, slope);
      await evidence(tx, me, await fact(tx, me, slope, "a"), "it");
      await evidence(tx, me, await fact(tx, me, gradient, "b"), "it");

      expect(shown(await notes(tx, me, o))).toEqual([["slope", ["a is so", "b is so"]]]);
    });
  });

  it("orders Facts by the chains inside the concept, following merges, and ignores chains that cross out of it", async () => {
    await rolledBack(async (tx) => {
      const me = await learner(tx);
      const o = await outcome(tx, me);
      const slope = await concept(tx, me, "slope");
      const limit = await concept(tx, me, "limit");
      await link(tx, o, slope);
      await link(tx, o, limit, "supporting");
      const conclusion = await fact(tx, me, slope, "conclusion");
      const premise = await fact(tx, me, slope, "premise");
      const premiseTwin = await fact(tx, me, slope, "premise-twin");
      const crossing = await fact(tx, me, limit, "crossing");
      await alias(tx, me, "fact", premiseTwin, premise);
      await chain(tx, me, [premiseTwin], conclusion);
      // Would hold `premise` back if chains leaving the concept counted.
      await chain(tx, me, [conclusion], crossing);
      await chain(tx, me, [crossing], premise);
      for (const id of [conclusion, premise, crossing]) await evidence(tx, me, id, "it");

      expect(shown(await notes(tx, me, o))).toEqual([
        ["limit", ["crossing is so"]],
        ["slope", ["premise is so", "conclusion is so"]],
      ]);
    });
  });

  it("orders concepts foundations first: by role, then by reasoning beneath them", async () => {
    await rolledBack(async (tx) => {
      const me = await learner(tx);
      const o = await outcome(tx, me);
      const [next, top, root, pre] = await Promise.all(["a-next", "b-top", "c-root", "d-pre"].map((k) => concept(tx, me, k)));
      await link(tx, o, next!, "next-level");
      await link(tx, o, top!, "core");
      await link(tx, o, root!, "core");
      await link(tx, o, pre!, "prerequisite");
      const [n, t, r, p] = [await fact(tx, me, next!, "n"), await fact(tx, me, top!, "t"), await fact(tx, me, root!, "r"), await fact(tx, me, pre!, "p")];
      await chain(tx, me, [r], t);
      for (const id of [n, t, r, p]) await evidence(tx, me, id, "it");

      expect((await notes(tx, me, o)).concepts.map((c) => c.key)).toEqual(["d-pre", "c-root", "b-top", "a-next"]);
    });
  });

  it("never reads another learner's Facts or evidence", async () => {
    await rolledBack(async (tx) => {
      const me = await learner(tx);
      const other = await learner(tx);
      const o = await outcome(tx, me);
      const mine = await concept(tx, me, "slope");
      await link(tx, o, mine);
      await fact(tx, me, mine, "a");
      await evidence(tx, other, await fact(tx, other, await concept(tx, other, "slope"), "a"), "it");

      expect(await notes(tx, me, o)).toEqual({ concepts: [] });
    });
  });
});
