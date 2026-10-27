/**
 * Database-backed check of the `ai_usage` columns. Runs only against the dev
 * database (`DEV_DATABASE_URL`), never `DATABASE_URL`, inside a transaction
 * that is always rolled back. Skipped when `DEV_DATABASE_URL` isn't set.
 */
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import { estimatedCostUsd } from "@/lib/learning/cost";
import * as schema from "./schema";

const url = process.env.DEV_DATABASE_URL;
const ROLLBACK = new Error("rollback");

describe.skipIf(!url)("ai_usage on the dev database", () => {
  const sql = postgres(url!, { max: 1, prepare: false });
  const db = drizzle(sql, { schema });
  afterAll(() => sql.end());

  it("stores tokens, cache, search queries, session and kind, and costs the row read back", async () => {
    let read: typeof schema.aiUsage.$inferSelect | undefined;
    await db
      .transaction(async (tx) => {
        const learnerId = `test_usage_${Date.now()}`;
        await tx.insert(schema.user).values({ id: learnerId, name: "Usage test", email: `${learnerId}@example.test` });
        await tx.insert(schema.aiUsage).values({
          id: `${learnerId}_row`,
          learnerId,
          kind: "coach",
          model: "gemini-3.8-flash",
          inputTokens: 1_000_000,
          cachedInputTokens: 600_000,
          outputTokens: 2_000,
          searchQueries: 3,
          sessionId: "ses_test",
          createdAt: new Date("2026-10-27T12:00:00Z"),
        });
        [read] = await tx.select().from(schema.aiUsage).where(eq(schema.aiUsage.learnerId, learnerId));
        throw ROLLBACK;
      })
      .catch((err) => {
        if (err !== ROLLBACK) throw err;
      });

    expect(read).toMatchObject({
      kind: "coach",
      inputTokens: 1_000_000,
      cachedInputTokens: 600_000,
      outputTokens: 2_000,
      searchQueries: 3,
      sessionId: "ses_test",
    });
    // 400k × 0.75/M + 600k × 0.075/M + 2k × 3.75/M + 3 × 0.014
    expect(estimatedCostUsd(read!)).toBeCloseTo(0.3945, 10);
  });

  it("gives a row from before usage was recorded zero tokens and no model", async () => {
    let read: typeof schema.aiUsage.$inferSelect | undefined;
    await db
      .transaction(async (tx) => {
        const learnerId = `test_usage_old_${Date.now()}`;
        await tx.insert(schema.user).values({ id: learnerId, name: "Usage test", email: `${learnerId}@example.test` });
        await tx.insert(schema.aiUsage).values({ id: `${learnerId}_row`, learnerId, kind: "find" });
        [read] = await tx.select().from(schema.aiUsage).where(eq(schema.aiUsage.learnerId, learnerId));
        throw ROLLBACK;
      })
      .catch((err) => {
        if (err !== ROLLBACK) throw err;
      });

    expect(read).toMatchObject({ model: null, inputTokens: 0, cachedInputTokens: 0, outputTokens: 0, searchQueries: 0, sessionId: null });
    expect(estimatedCostUsd(read!)).toBe(0);
  });
});
