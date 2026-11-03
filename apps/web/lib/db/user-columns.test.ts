/**
 * Guest mode is gone and its accounts are retired (#168, #274): `user` has no
 * guest flag, in the schema or (on the dev database) in Postgres.
 */
import { getTableColumns } from "drizzle-orm";
import postgres from "postgres";
import { describe, expect, it } from "vitest";
import { user } from "./schema";

describe("user columns", () => {
  it("has no isAnonymous in the schema", () => {
    expect(Object.keys(getTableColumns(user))).not.toContain("isAnonymous");
  });

  const url = process.env.DEV_DATABASE_URL;
  const safe = Boolean(url) && url !== process.env.DATABASE_URL;
  it.skipIf(!safe)("has no is_anonymous column on the dev database", async () => {
    const sql = postgres(url!, { max: 1, prepare: false, onnotice: () => {} });
    try {
      const cols = await sql`select column_name from information_schema.columns
        where table_schema = 'broadly' and table_name = 'user' and column_name = 'is_anonymous'`;
      expect(cols.length).toBe(0);
    } finally {
      await sql.end();
    }
  });
});
