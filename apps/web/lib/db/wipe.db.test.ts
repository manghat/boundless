/**
 * Database-backed check of the wipe: auth tables and the migrations journal
 * survive, everything else in `broadly` is emptied.
 *
 * Runs only against a throwaway database named by `WIPE_TEST_DATABASE_URL`
 * (a Neon branch made for this), inside a transaction that is always rolled
 * back. Never the shared dev or production databases: it refuses to start if
 * that URL's host matches `DATABASE_URL` or `DEV_DATABASE_URL`. Skipped when
 * the variable isn't set.
 */
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import { KEPT_TABLES, rowCount, wipeLearningData } from "./wipe";

const url = process.env.WIPE_TEST_DATABASE_URL;
const ROLLBACK = new Error("rollback");
const host = (u: string | undefined) => (u ? new URL(u).hostname : null);

describe.skipIf(!url)("the wipe on a throwaway database", () => {
  let sql: postgres.Sql | undefined;
  afterAll(() => sql?.end());

  function throwawayDatabase(): postgres.Sql {
    const shared = [process.env.DATABASE_URL, process.env.DEV_DATABASE_URL].filter(Boolean).map(host);
    if (shared.includes(host(url))) throw new Error("WIPE_TEST_DATABASE_URL must be a throwaway branch, not dev or production.");
    return (sql = postgres(url!, { max: 1, prepare: false, onnotice: () => {} }));
  }

  it("empties the learning tables and leaves auth tables and the migrations journal untouched", async () => {
    let before: Record<string, number> = {};
    let after: Record<string, number> = {};
    let wiped: string[] = [];
    const wipedLeft: Record<string, number> = {};
    let learningBefore = 0;
    await throwawayDatabase()
      .begin(async (tx) => {
        const id = `test_wipe_${Date.now()}`;
        await tx`insert into broadly."user" (id, name, email) values (${id}, 'Wipe test', ${`${id}@example.test`})`;
        await tx`insert into broadly.learner_context (learner_id, text) values (${id}, 'I teach chemistry')`;
        learningBefore = await rowCount(tx, "broadly", "learner_context");

        const kept = await keptCounts(tx);
        before = kept;
        wiped = await wipeLearningData(tx);
        after = await keptCounts(tx);
        for (const t of wiped) {
          wipedLeft[t] = await rowCount(tx, "broadly", t);
        }
        throw ROLLBACK;
      })
      .catch((err) => {
        if (err !== ROLLBACK) throw err;
      });

    expect(before.user).toBeGreaterThan(0);
    expect(learningBefore).toBeGreaterThan(0);
    expect(wipedLeft.learner_context).toBe(0);
    expect(after).toEqual(before);
    expect(wiped).toContain("outcomes");
    expect(wiped).toContain("ai_usage");
    for (const t of KEPT_TABLES) expect(wiped).not.toContain(t);
    expect(Object.values(wipedLeft).every((n) => n === 0)).toBe(true);
  });

  async function keptCounts(tx: postgres.TransactionSql) {
    const counts: Record<string, number> = {};
    for (const t of ["user", "session", "account", "verification"]) {
      counts[t] = await rowCount(tx, "broadly", t);
    }
    // The drizzle-kit journal lives in its own schema; count it wherever it is.
    const journals = await tx<{ s: string }[]>`
      select table_schema as s from information_schema.tables where table_name = '__drizzle_migrations'`;
    for (const { s } of journals) {
      counts[`${s}.__drizzle_migrations`] = await rowCount(tx, s, "__drizzle_migrations");
    }
    return counts;
  }
});
