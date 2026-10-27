/**
 * The one-time cutover to the one Learning Map per learner.
 *
 *   CUTOVER_DATABASE_URL=… bun scripts/cutover.ts            # dry run: checks, then rolls back
 *   CUTOVER_DATABASE_URL=… bun scripts/cutover.ts --apply    # writes
 *
 * The database is named explicitly, never taken from DATABASE_URL. Running it
 * against the main database also needs `--main`, and the user's go-ahead: it
 * is rehearsed on the dev database first. Old columns are only read. Safe to
 * rerun. Prints counts and the held-concept check; exits 1 if a held concept
 * would be lost or an old column changed.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@/lib/db/schema";
import { runCutover } from "@/lib/learning/cutover-store";

const url = process.env.CUTOVER_DATABASE_URL;
const apply = process.argv.includes("--apply");
const main = process.argv.includes("--main");
if (!url) {
  console.error("Set CUTOVER_DATABASE_URL to the database to cut over.");
  process.exit(2);
}
if (url === process.env.DATABASE_URL && !main) {
  console.error("CUTOVER_DATABASE_URL is the main database. Pass --main once the dev rehearsal passed and the user approved.");
  process.exit(2);
}

const sql = postgres(url, { max: 1, prepare: false, onnotice: () => {} });
try {
  const report = await runCutover(drizzle(sql, { schema }), { apply });
  console.log(JSON.stringify({ mode: apply ? "applied" : "dry run (rolled back)", ...report }, null, 2));
  if (report.held.missing.length || !report.oldColumnsUntouched) process.exitCode = 1;
} finally {
  await sql.end();
}
