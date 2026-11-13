/**
 * Delete everything: removing the user row leaves nothing of the learner
 * behind, and another learner's record untouched. Against the dev database
 * only (`DEV_DATABASE_URL`), rolled back; skipped without it.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import type { MapDb } from "./learner-map-store";
import { assembleRecord, deleteLearnerRecord, loadRecordRows } from "./record-export";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 1, prepare: false, onnotice: () => {} }) : null;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

const source = { kind: "migration" as const, outcomeId: "x", nodeId: "x" };

/** A learner with an outcome, a concept, a Fact and a learning event. */
async function seed(tx: MapDb) {
  const id = newId("usr");
  await tx.insert(schema.user).values({ id, name: "T", email: `${id}@example.test` });
  const outcomeId = newId("out");
  await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId: id, label: "o", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
  const conceptId = newId("con");
  await tx.insert(schema.learnerConcepts).values({ id: conceptId, learnerId: id, key: "k", label: "K", definition: null, source });
  await tx.insert(schema.learnerFacts).values({ id: newId("fct"), learnerId: id, conceptId, key: "k/f", statement: "s", source });
  await tx.insert(schema.learningEvents).values({ id: newId("evt"), learnerId: id, outcomeId, type: "test.event" });
  return id;
}

async function count(tx: MapDb, learnerId: string) {
  const n = async (t: typeof schema.outcomes | typeof schema.learnerConcepts | typeof schema.learnerFacts | typeof schema.learningEvents) =>
    (await tx.select({ id: t.id }).from(t).where(eq(t.learnerId, learnerId))).length;
  return {
    user: (await tx.select({ id: schema.user.id }).from(schema.user).where(eq(schema.user.id, learnerId))).length,
    outcomes: await n(schema.outcomes),
    concepts: await n(schema.learnerConcepts),
    facts: await n(schema.learnerFacts),
    events: await n(schema.learningEvents),
  };
}

describe.skipIf(!safe)("Delete everything", () => {
  it("leaves zero rows of the learner behind, and the other learner's untouched", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const gone = await seed(tx);
        const kept = await seed(tx);
        const exported = assembleRecord(await loadRecordRows(tx, gone), new Date());
        expect([exported.outcomes.length, exported.concepts.length, exported.facts.length, exported.events.length]).toEqual([1, 1, 1, 1]);
        await deleteLearnerRecord(tx, gone);
        seen = { gone: await count(tx, gone), kept: await count(tx, kept) };
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });
    expect(seen).toEqual({
      gone: { user: 0, outcomes: 0, concepts: 0, facts: 0, events: 0 },
      kept: { user: 1, outcomes: 1, concepts: 1, facts: 1, events: 1 },
    });
  }, 120_000);
});
