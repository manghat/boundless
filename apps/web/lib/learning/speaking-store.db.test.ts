/**
 * The speaking-minutes ledger on the dev database (`DEV_DATABASE_URL`, never
 * `DATABASE_URL`), inside a transaction that is always rolled back.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import * as schema from "@/lib/db/schema";
import { beginSpeaking, fileSpeaking, speakingSecondsUsed } from "./speaking-store";

const url = process.env.DEV_DATABASE_URL;
const ROLLBACK = new Error("rollback");

describe.skipIf(!url)("speaking minutes on the dev database", () => {
  const sql = postgres(url!, { max: 1, prepare: false });
  const db = drizzle(sql, { schema });
  afterAll(() => sql.end());

  it("counts filed sections at their charge, open ones at their time passed, and nothing from yesterday", async () => {
    const t0 = new Date("2026-10-28T10:00:00Z");
    const at = (s: number) => new Date(t0.getTime() + s * 1000);
    const seen: number[] = [];
    await db
      .transaction(async (tx) => {
        const learnerId = `test_speak_${Date.now()}`;
        await tx.insert(schema.user).values({ id: learnerId, name: "Speaking test", email: `${learnerId}@example.test` });
        await beginSpeaking(tx, { learnerId, mode: "live", grantSeconds: 600, now: new Date(t0.getTime() - 25 * 3600_000) });
        const a = await beginSpeaking(tx, { learnerId, mode: "live", grantSeconds: 600, now: t0 });
        await fileSpeaking(tx, { learnerId, id: a, reportedSeconds: 40, now: at(50) });
        // Filing twice doesn't charge twice.
        await fileSpeaking(tx, { learnerId, id: a, reportedSeconds: 400, now: at(500) });
        await beginSpeaking(tx, { learnerId, mode: "file", grantSeconds: 120, now: at(100) });
        seen.push(await speakingSecondsUsed(tx, learnerId, at(130)));
        seen.push(await speakingSecondsUsed(tx, learnerId, at(1000)));
        await expect(fileSpeaking(tx, { learnerId: "someone_else", id: a, reportedSeconds: 1, now: at(60) })).resolves.toBe(false);
        throw ROLLBACK;
      })
      .catch((e) => {
        if (e !== ROLLBACK) throw e;
      });
    expect(seen).toEqual([40 + 30, 40 + 120]);
  }, 60_000);
});
