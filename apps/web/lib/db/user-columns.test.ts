/**
 * Guest learners are back (2026-11-12, reversing #168): `user.is_anonymous`
 * marks a guest, in the schema and (on the dev database) in Postgres.
 */
import { getTableColumns } from "drizzle-orm";
import postgres from "postgres";
import { describe, expect, it } from "vitest";
import { user } from "./schema";

describe("user columns", () => {
  it("has isAnonymous in the schema", () => {
    expect(Object.keys(getTableColumns(user))).toContain("isAnonymous");
  });

  const url = process.env.DEV_DATABASE_URL;
  const safe = Boolean(url) && url !== process.env.DATABASE_URL;
  it.skipIf(!safe)("has the is_anonymous column on the dev database", async () => {
    const sql = postgres(url!, { max: 1, prepare: false, onnotice: () => {} });
    try {
      const cols = await sql`select column_name from information_schema.columns
        where table_schema = 'broadly' and table_name = 'user' and column_name = 'is_anonymous'`;
      expect(cols.length).toBe(1);
    } finally {
      await sql.end();
    }
  });
});
