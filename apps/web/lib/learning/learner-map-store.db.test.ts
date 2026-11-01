/**
 * Database-backed checks for the learner map's writer, against the dev
 * database only (`DEV_DATABASE_URL`), inside a transaction that is rolled
 * back. Skipped when it isn't set; never pointed at `DATABASE_URL`.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { samplePlan, sampleUnderstanding, sampleUnderstandingWithFacts, sampleVideoId } from "./fixtures";
import { loadGoalProgress, loadLearnerMapView, storeAcceptance, writeToLearnerMap } from "./learner-map-store";
import { acceptInRegion, regionOf } from "./learner-map-read";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 1, prepare: false }) : null;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

describe.skipIf(!safe)("learner map writer on the dev database", () => {
  it("planning an outcome stores learner-wide concepts, edges and links alongside the old map, and a rerun adds nothing", async () => {
    const db = drizzle(sql!, { schema });
    let seen: { concepts: number; edges: number; links: number; events: number; again: number } | null = null;
    await db
      .transaction(async (tx) => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "Test", email: `${learnerId}@example.test` });
        const [resource] = await tx
          .insert(schema.resources)
          .values({ id: newId("res"), learnerId, provider: "youtube", externalId: sampleVideoId, url: "https://youtu.be/x", title: "t", status: "ready", understanding: sampleUnderstanding })
          .returning();
        const outcomeId = newId("out");
        await tx.insert(schema.outcomes).values({
          id: outcomeId,
          learnerId,
          label: "Explain a forward pass",
          calibration: { familiarity: "new", intent: "curious", path: "thorough" },
          mapNodes: samplePlan.map.nodes,
          mapEdges: samplePlan.map.edges,
        });
        const attachmentId = newId("att");
        await tx.insert(schema.attachments).values({ id: attachmentId, outcomeId, resourceId: resource!.id, plan: samplePlan });

        const video = { kind: "video-understanding" as const, resourceId: resource!.id, externalId: sampleVideoId, understanding: sampleUnderstanding };
        const planner = { kind: "planner-link" as const, outcomeId, attachmentId, plan: samplePlan };
        await writeToLearnerMap(tx, learnerId, video);
        await writeToLearnerMap(tx, learnerId, planner);
        const again = [await writeToLearnerMap(tx, learnerId, video), await writeToLearnerMap(tx, learnerId, planner)];

        const count = async (rows: Promise<unknown[]>) => (await rows).length;
        seen = {
          concepts: await count(tx.select().from(schema.learnerConcepts).where(eq(schema.learnerConcepts.learnerId, learnerId))),
          edges: await count(tx.select().from(schema.conceptEdges).where(eq(schema.conceptEdges.learnerId, learnerId))),
          links: await count(tx.select().from(schema.outcomeConcepts).where(eq(schema.outcomeConcepts.outcomeId, outcomeId))),
          events: await count(tx.select().from(schema.learningEvents).where(eq(schema.learningEvents.learnerId, learnerId))),
          again: again.reduce((n, w) => n + w.concepts.length + w.edges.length + w.links.length + w.log.length, 0),
        };
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });

    // 10 video concepts + 4 the plan alone names; 6 prerequisite/part-of edges; 8 non-goal plan nodes.
    expect(seen).toEqual({ concepts: 14, edges: 6, links: 8, events: 14 + 6 + 8, again: 0 });
  }, 60_000);

  it("a video whose understanding gains Facts stores them under its concepts, joined by chains, and a rerun adds nothing", async () => {
    const db = drizzle(sql!, { schema });
    let seen: { facts: number; chains: string[]; again: number } | null = null;
    await db
      .transaction(async (tx) => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "Test", email: `${learnerId}@example.test` });
        const [resource] = await tx
          .insert(schema.resources)
          .values({ id: newId("res"), learnerId, provider: "youtube", externalId: sampleVideoId, url: "https://youtu.be/x", title: "t", status: "ready", understanding: sampleUnderstanding })
          .returning();
        const video = { kind: "video-understanding" as const, resourceId: resource!.id, externalId: sampleVideoId, understanding: sampleUnderstanding };
        await writeToLearnerMap(tx, learnerId, video);
        await writeToLearnerMap(tx, learnerId, { ...video, understanding: sampleUnderstandingWithFacts });
        const again = await writeToLearnerMap(tx, learnerId, { ...video, understanding: sampleUnderstandingWithFacts });

        const facts = await tx.select().from(schema.learnerFacts).where(eq(schema.learnerFacts.learnerId, learnerId));
        const chains = await tx.select().from(schema.factChains).where(eq(schema.factChains.learnerId, learnerId));
        const concepts = new Set((await tx.select().from(schema.learnerConcepts).where(eq(schema.learnerConcepts.learnerId, learnerId))).map((c) => c.id));
        const slug = new Map(facts.map((f) => [f.id, f.key.split("/")[1]]));
        expect(facts.every((f) => concepts.has(f.conceptId))).toBe(true);
        seen = {
          facts: facts.length,
          chains: chains.map((c) => `${c.premiseFactIds.map((p) => slug.get(p)).join(" + ")} ⇒ ${slug.get(c.conclusionFactId)}`).sort(),
          again: again.facts.length + again.chains.length + again.log.length,
        };
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });

    expect(seen).toEqual({
      facts: 8,
      chains: [
        "activation-is-sigmoid-of-sum-plus-bias ⇒ layer-transition-is-sigma-wa-plus-b",
        "weighted-sum-can-be-any-number + sigmoid-squashes-into-zero-one ⇒ activation-is-sigmoid-of-sum-plus-bias",
      ],
      again: 0,
    });
  }, 60_000);

  it("a concept accepted in one outcome reads as held in another that links it, and a reopen lowers it", async () => {
    const db = drizzle(sql!, { schema });
    let seen: { inB: unknown; afterReopen: unknown; goal: unknown } | null = null;
    await db
      .transaction(async (tx) => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "Test", email: `${learnerId}@example.test` });
        const [resource] = await tx
          .insert(schema.resources)
          .values({ id: newId("res"), learnerId, provider: "youtube", externalId: sampleVideoId, url: "https://youtu.be/x", title: "t", status: "ready", understanding: sampleUnderstanding })
          .returning();
        const outcome = async (label: string) => {
          const outcomeId = newId("out");
          await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId, label, calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
          const attachmentId = newId("att");
          await tx.insert(schema.attachments).values({ id: attachmentId, outcomeId, resourceId: resource!.id, plan: samplePlan });
          await writeToLearnerMap(tx, learnerId, { kind: "planner-link", outcomeId, attachmentId, plan: samplePlan });
          return outcomeId;
        };
        const a = await outcome("A");
        const b = await outcome("B");
        const region = async (id: string, label: string) =>
          regionOf(await loadLearnerMapView(tx, learnerId), { id, label, plans: [samplePlan], goalProgress: (await loadGoalProgress(tx, learnerId, [id])).get(id) });

        const accept = async (to: "demonstrated" | "engaged", evidenceId: string) => {
          const write = acceptInRegion(await region(a, "A"), {
            outcomeId: a,
            evidenceId,
            at: new Date().toISOString(),
            updates: [
              { nodeId: "activation-bias", to },
              { nodeId: "pixel-to-digit-forward-pass", to },
            ],
          });
          await storeAcceptance(tx, learnerId, a, write);
        };
        await accept("demonstrated", "evd_1");
        const inB = await region(b, "B");
        await accept("engaged", "evd_2");
        seen = {
          inB: { state: inB.progress["activation-bias"]?.state, alsoIn: inB.alsoIn["activation-bias"], goal: inB.progress["pixel-to-digit-forward-pass"] },
          afterReopen: (await region(b, "B")).progress["activation-bias"]?.state,
          goal: (await region(a, "A")).progress["pixel-to-digit-forward-pass"]?.state,
        };
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });

    expect(seen).toMatchObject({ inB: { state: "demonstrated", goal: undefined }, afterReopen: "engaged", goal: "engaged" });
    expect((seen!.inB as { alsoIn: { label: string }[] }).alsoIn.map((o) => o.label)).toEqual(["A"]);
  }, 60_000);

  it("a detour never links a stop beneath one it already sits above: the stored edges are read, so no two-concept cycle", async () => {
    const db = drizzle(sql!, { schema });
    let edges: { from: string; to: string }[] | null = null;
    const stop = (key: string) => ({ key, label: key, definition: `${key} defined.`, why: `why ${key}`, role: "prerequisite" as const, facts: [] });
    await db
      .transaction(async (tx) => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "Test", email: `${learnerId}@example.test` });
        const outcomeId = newId("out");
        await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain softmax", calibration: { familiarity: "new", intent: "curious", path: "thorough" }, mapNodes: [], mapEdges: [] });
        const detour = (key: string, under: string) => ({ kind: "untangle-route" as const, outcomeId, untangleId: "unt_1", stops: [stop(key)], detour: true as const, under });
        await writeToLearnerMap(tx, learnerId, { kind: "untangle-route", outcomeId, untangleId: "unt_1", stops: [stop("softmax"), stop("ratios")] });
        await writeToLearnerMap(tx, learnerId, detour("softmax", "ratios"));
        await writeToLearnerMap(tx, learnerId, detour("ratios", "softmax"));
        const keys = new Map((await tx.select().from(schema.learnerConcepts).where(eq(schema.learnerConcepts.learnerId, learnerId))).map((c) => [c.id, c.key]));
        edges = (await tx.select().from(schema.conceptEdges).where(eq(schema.conceptEdges.learnerId, learnerId))).map((e) => ({ from: keys.get(e.fromConceptId)!, to: keys.get(e.toConceptId)! }));
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });
    expect(edges).toEqual([{ from: "softmax", to: "ratios" }]);
  }, 60_000);
});
