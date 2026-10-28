/**
 * Database-backed checks for background checkpoints, against the dev
 * database only (`DEV_DATABASE_URL`), in transactions that are rolled back.
 * Skipped when it isn't set; never pointed at `DATABASE_URL`. Model calls are
 * replaced by the ops passed in.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { runCheckpoint, type CheckpointOps } from "./checkpoint";
import type { MapDb } from "./learner-map-store";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 3, prepare: false, onnotice: () => {} }) : null;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

/** Embeds by label from a table; judges every pair same at the same grain; records calls in memory. */
function fakeOps(vectors: Record<string, number[]>, calls: string[] = []): CheckpointOps {
  const call = { model: "mock", inputTokens: 1, cachedInputTokens: 0, outputTokens: 0, searchQueries: 0 };
  return {
    embeddingModel: "mock-embedding",
    embed: async (ideas) => ({ embeddings: ideas.map((i) => vectors[i.label] ?? [0, 0, 1]), model: "mock-embedding", call }),
    judge: async (pairs) => ({ verdicts: pairs.map((p) => ({ aId: p.a.id, bId: p.b.id, by: "model" as const, verdict: "same" as const, sameGrain: true })), call }),
    record: async (_learnerId, kind) => {
      calls.push(kind);
    },
  };
}

async function seed(tx: MapDb, concepts: { key: string; label: string; checked?: boolean }[]) {
  const learnerId = newId("usr");
  await tx.insert(schema.user).values({ id: learnerId, name: "Test", email: `${learnerId}@example.test` });
  const ids: Record<string, string> = {};
  let n = 0;
  for (const c of concepts) {
    const id = newId("con");
    ids[c.key] = id;
    await tx.insert(schema.learnerConcepts).values({
      id,
      learnerId,
      key: c.key,
      label: c.label,
      definition: null,
      source: { kind: "migration", outcomeId: "out_x", nodeId: c.key },
      createdAt: new Date(Date.UTC(2026, 9, 1, 0, n++)),
      ...(c.checked ? { embedding: [1, 0, 0], embeddingModel: "mock-embedding", identityCheckedAt: new Date() } : {}),
    });
  }
  return { learnerId, ids };
}

describe.skipIf(!safe)("background checkpoints on the dev database", { timeout: 90_000 }, () => {
  it("embeds provisional ideas, merges a Same Idea as an alias with a logged verdict, and records identity usage off the allowance", async () => {
    const db = drizzle(sql!, { schema });
    const calls: string[] = [];
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const { learnerId, ids } = await seed(tx, [
          { key: "sigmoid", label: "Sigmoid", checked: true },
          { key: "logistic", label: "Logistic function" },
          { key: "matrix", label: "Matrix" },
        ]);
        const result = await runCheckpoint(tx, learnerId, fakeOps({ "Logistic function": [1, 0, 0], Matrix: [0, 1, 0] }, calls));
        const aliases = await tx.select().from(schema.mapAliases).where(eq(schema.mapAliases.learnerId, learnerId));
        const verdicts = await tx.select().from(schema.mapIdentityVerdicts).where(eq(schema.mapIdentityVerdicts.learnerId, learnerId));
        const concepts = await tx.select().from(schema.learnerConcepts).where(eq(schema.learnerConcepts.learnerId, learnerId));
        const events = await tx.select().from(schema.learningEvents).where(eq(schema.learningEvents.learnerId, learnerId));
        seen = {
          result,
          aliases: aliases.map((a) => [a.aliasId, a.canonicalId]),
          verdicts: verdicts.map((v) => [v.aId, v.bId, v.verdict, v.by]),
          provisional: concepts.filter((c) => !c.identityCheckedAt).length,
          embedded: concepts.every((c) => c.embedding?.length === 3 && c.embeddingModel === "mock-embedding"),
          events: events.map((e) => e.type).sort(),
          expected: { aliases: [[ids.logistic, ids.sigmoid]] },
        };
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });
    const s = seen as Record<string, any>;
    expect(s.result).toMatchObject({ ran: true, checked: 2, judged: 1, merged: 1 });
    expect(s.aliases).toEqual(s.expected.aliases);
    expect(s.verdicts).toEqual([[s.expected.aliases[0][0], s.expected.aliases[0][1], "same", "model"]]);
    expect(s.provisional).toBe(0);
    expect(s.embedded).toBe(true);
    expect(s.events).toEqual(["SameIdeaJudged", "SameIdeaMerged"]);
    expect(calls).toEqual(["identity", "identity"]);
  });

  it("never changes Progress State, and leaves held twins with differing states as a Stack", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const { learnerId, ids } = await seed(tx, [
          { key: "sigmoid", label: "Sigmoid", checked: true },
          { key: "logistic", label: "Logistic function" },
        ]);
        await tx.insert(schema.progressStates).values({ id: newId("pst"), learnerId, conceptId: ids.sigmoid!, state: "engaged", evidenceIds: ["ev_1"] });
        const before = await tx.select().from(schema.progressStates).where(eq(schema.progressStates.learnerId, learnerId));
        await runCheckpoint(tx, learnerId, fakeOps({ "Logistic function": [1, 0, 0] }));
        const after = await tx.select().from(schema.progressStates).where(eq(schema.progressStates.learnerId, learnerId));
        const aliases = await tx.select().from(schema.mapAliases).where(eq(schema.mapAliases.learnerId, learnerId));
        const verdicts = await tx.select().from(schema.mapIdentityVerdicts).where(eq(schema.mapIdentityVerdicts.learnerId, learnerId));
        seen = { before, after, aliases: aliases.length, verdicts: verdicts.map((v) => v.verdict) };
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });
    const s = seen as Record<string, any>;
    expect(s.after).toEqual(s.before);
    expect(s.aliases).toBe(0);
    expect(s.verdicts).toEqual(["same"]);
  });

  it("runs one batch per learner at a time: a second checkpoint while one holds the lock does nothing", async () => {
    const db = drizzle(sql!, { schema });
    let learnerId = "";
    let release!: () => void;
    const holding = new Promise<void>((r) => (release = r));
    let locked!: () => void;
    const lockTaken = new Promise<void>((r) => (locked = r));
    const ops = fakeOps({});
    const slow: CheckpointOps = {
      ...ops,
      embed: async (ideas) => {
        locked();
        await holding;
        return ops.embed(ideas);
      },
    };
    // The first batch holds the learner's lock while it embeds. Its rows are never committed,
    // so the other connections see no such learner: only the lock is shared.
    const first = db
      .transaction(async (tx) => {
        ({ learnerId } = await seed(tx, [{ key: "a", label: "A" }]));
        const result = await runCheckpoint(tx, learnerId, slow);
        throw Object.assign(new Rollback(), { result });
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
        return (e as Rollback & { result: unknown }).result;
      });
    await lockTaken;
    const second = await db.transaction((tx) => runCheckpoint(tx, learnerId, ops));
    release();
    expect(second).toEqual({ ran: false });
    expect(await first).toMatchObject({ ran: true });
    // Once the first batch ends, the lock is free again.
    expect(await db.transaction((tx) => runCheckpoint(tx, learnerId, ops))).toMatchObject({ ran: true, checked: 0 });
  });
});
