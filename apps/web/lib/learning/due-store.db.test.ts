/**
 * Storing per-Fact due dates and Held Up. Against the dev database only
 * (`DEV_DATABASE_URL`), rolled back; skipped without it.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { newId } from "@/lib/id";
import { loadDueDates, storeDueAfterPractice, storeFirstDueDates } from "./due-store";
import type { MapDb } from "./learner-map-store";
import { startUntangle } from "./untangle";
import { storeUntangleWrites } from "./untangle-store";

const url = process.env.DEV_DATABASE_URL;
const safe = Boolean(url) && url !== process.env.DATABASE_URL;
const sql = safe ? postgres(url!, { max: 1, prepare: false, onnotice: () => {} }) : null;
afterAll(async () => {
  await sql?.end();
});

class Rollback extends Error {}

const DAY = 24 * 60 * 60 * 1000;
const positive = { slug: "positive", statement: "Softmax makes every weight positive.", premises: [], hunch: "?" };
const sums = { slug: "sums", statement: "Softmax weights sum to one.", premises: [], hunch: "?" };
const stop = { key: "softmax", label: "Softmax", definition: "d", why: "It shares attention out.", role: "core" as const, facts: [positive, sums] };

describe.skipIf(!safe)("storing due dates and Held Up", () => {
  it("moves an answered Fact's due date, marks a Demonstrated concept Held Up, and dates its other Facts once", async () => {
    const db = drizzle(sql!, { schema });
    let seen: unknown = null;
    await db
      .transaction(async (tx) => {
        const learnerId = newId("usr");
        await tx.insert(schema.user).values({ id: learnerId, name: "T", email: `${learnerId}@example.test` });
        const outcomeId = newId("out");
        await tx.insert(schema.outcomes).values({ id: outcomeId, learnerId, label: "Explain attention", calibration: { familiarity: "new", intent: "curious", path: "thorough" } });
        const untangle = startUntangle({ id: newId("unt"), outcomeId, outcomeLabel: "Explain attention", held: {}, known: [] });
        await storeUntangleWrites(tx as MapDb, learnerId, untangle, [
          { kind: "join-region", stops: [stop] },
          { kind: "keep-fact", stopKey: "softmax", fact: positive },
          { kind: "keep-fact", stopKey: "softmax", fact: sums },
        ]);
        const [concept] = await tx.select({ id: schema.learnerConcepts.id }).from(schema.learnerConcepts).where(eq(schema.learnerConcepts.learnerId, learnerId));
        const facts = await tx.select({ id: schema.learnerFacts.id, statement: schema.learnerFacts.statement }).from(schema.learnerFacts).where(eq(schema.learnerFacts.learnerId, learnerId));
        const answered = facts.find((f) => f.statement === positive.statement)!.id;
        const now = new Date();
        const demonstratedAt = new Date(now.getTime() - 12 * DAY);
        await tx.insert(schema.progressStates).values({ id: newId("pst"), learnerId, conceptId: concept!.id, state: "demonstrated", outcomeId, updatedAt: demonstratedAt });
        const evidence = (at: Date) => ({
          id: newId("fev"),
          learnerId,
          factId: answered,
          outcomeId,
          sessionId: "prc_x",
          mode: "recall" as const,
          verdict: "it" as const,
          hintRung: 0,
          recent: false,
          cameToMindUnprompted: true,
          createdAt: at,
        });
        await tx.insert(schema.factEvidence).values([evidence(new Date(now.getTime() - 5 * DAY)), evidence(now)]);

        await storeDueAfterPractice(tx as MapDb, learnerId, "prc_x", [{ factId: answered, cameToMindUnprompted: true, recent: false, at: now.toISOString() }]);
        const afterPractice = await loadDueDates(tx as MapDb, learnerId);
        await storeFirstDueDates(tx as MapDb, learnerId, [concept!.id], now, "evd_x");
        await storeFirstDueDates(tx as MapDb, learnerId, [concept!.id], now, "evd_y");
        const all = await loadDueDates(tx as MapDb, learnerId);
        const [progress] = await tx.select().from(schema.progressStates).where(eq(schema.progressStates.learnerId, learnerId));
        seen = {
          afterPractice: afterPractice.map((d) => ({ answered: d.factId === answered, round: d.round, days: Math.round((new Date(d.dueAt).getTime() - now.getTime()) / DAY) })),
          all: all.length,
          dueNow: (await loadDueDates(tx as MapDb, learnerId, { dueBy: now })).length,
          heldUp: progress!.heldUp && { round: progress!.heldUp.round },
          state: progress!.state,
          updatedAtKept: progress!.updatedAt.getTime() === demonstratedAt.getTime(),
        };
        throw new Rollback();
      })
      .catch((e) => {
        if (!(e instanceof Rollback)) throw e;
      });

    expect(seen).toEqual({
      afterPractice: [{ answered: true, round: 1, days: 3 }],
      all: 2,
      dueNow: 0,
      // Twelve days on from Demonstrated: held up a couple of weeks on.
      heldUp: { round: 2 },
      state: "demonstrated",
      updatedAtKept: true,
    });
  }, 60_000);
});
