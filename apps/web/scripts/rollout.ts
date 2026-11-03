/**
 * Production rollout for a release's migrations, run by the owner one step at
 * a time. Never prints a database URL.
 *
 *   bun --env-file=.env.local scripts/rollout.ts status   # read-only: applied migrations and what this release adds
 *   bun --env-file=.env.local scripts/rollout.ts migrate  # applies pending migrations to DATABASE_URL (production)
 *   bun --env-file=.env.local scripts/rollout.ts guests   # read-only: the guest accounts left from guest mode (#168)
 *   bun --env-file=.env.local scripts/rollout.ts retire-guests --confirm  # deletes them, keeping videos only guests had watched
 *
 * `--dev` targets DEV_DATABASE_URL instead, to rehearse.
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { guestCensus, retireGuests } from "../lib/learning/retire-guests";
import type { MapDb } from "../lib/learning/learner-map-store";

const [step] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const dev = process.argv.includes("--dev");
const url = dev ? process.env.DEV_DATABASE_URL : process.env.DATABASE_URL;
if (!url) throw new Error(`${dev ? "DEV_DATABASE_URL" : "DATABASE_URL"} is not set`);
const target = dev ? "dev" : "PRODUCTION";
const host = new URL(url).host.split(".")[0] ?? "";

const journal = JSON.parse(readFileSync(new URL("../lib/db/migrations/meta/_journal.json", import.meta.url), "utf8")) as { entries: { tag: string; when: number }[] };

async function status() {
  const sql = postgres(url!, { max: 1, prepare: false, onnotice: () => {} });
  // drizzle-kit applies every journal entry newer than the latest one recorded.
  const latest = Number((await sql`select coalesce(max(created_at), 0)::text as at from drizzle.__drizzle_migrations`)[0]!.at);
  const pending = journal.entries.filter((e) => e.when > latest).map((e) => e.tag);
  const applied = journal.entries.length - pending.length;
  const cols = await sql`select column_name from information_schema.columns where table_schema = 'broadly' and table_name = 'fact_evidence' and column_name in ('picked_option', 'wrong_idea', 'answered')`;
  const reports = await sql`select to_regclass('broadly.problem_reports') is not null as present`;
  console.log(`Target: ${target} (endpoint ${host.slice(0, 12)}…)`);
  console.log(`Migrations applied: ${applied} of ${journal.entries.length}${pending.length ? `; pending: ${pending.join(", ")}` : "; none pending"}`);
  console.log(`fact_evidence option columns present: ${cols.length} of 3`);
  console.log(`problem_reports table present: ${reports[0]!.present ? "yes" : "no"}`);
  // A migration with an earlier timestamp than the latest recorded is skipped by drizzle-kit, so "none pending" can hide a missing one.
  const present = cols.length === 3 && reports[0]!.present;
  if (!pending.length && !present) console.log("MISMATCH: none pending, yet this release's columns or table are missing. Do not migrate; a migration is out of order.");
  await sql.end();
  if (!pending.length && !present) process.exit(1);
}

function migrate() {
  console.log(`Applying pending migrations to ${target} (endpoint ${host.slice(0, 12)}…)`);
  const run = spawnSync("bun", ["run", "db:migrate"], { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, DATABASE_URL: url } });
  // drizzle-kit can echo connection details; print only its last lines with anything URL-like removed.
  const out = `${run.stdout}${run.stderr}`.replace(/postgres(ql)?:\/\/\S+/g, "<url>").trim().split("\n").slice(-8).join("\n");
  console.log(out);
  console.log(run.status === 0 ? "Done. Run `status` to confirm." : `Failed (exit ${run.status}).`);
  process.exit(run.status ?? 1);
}

/** Guest mode is gone (#168); its accounts and their data go, after the release that removed it is live. */
async function guests(retire: boolean) {
  const sql = postgres(url!, { max: 1, prepare: false, onnotice: () => {} });
  const db = drizzle(sql) as unknown as MapDb;
  console.log(`Target: ${target} (endpoint ${host.slice(0, 12)}…)`);
  const before = await guestCensus(db);
  console.log(`Guest accounts: ${before.guests}; their sessions: ${before.sessions}; their videos: ${before.resources}`);
  console.log(`Watched videos only guests hold (kept in the video library): ${before.videosToKeep}`);
  if (retire && !process.argv.includes("--confirm")) console.log("Not deleting: pass --confirm to delete these guests and their data.");
  else if (retire) {
    const done = await retireGuests(db);
    console.log(`Deleted ${done.deletedGuests} guest accounts with their data; kept ${done.keptVideos} watched videos in the library.`);
    const after = await guestCensus(db);
    console.log(`Guest accounts left: ${after.guests}`);
  }
  await sql.end();
}

if (step === "status") await status();
else if (step === "migrate") migrate();
else if (step === "guests") await guests(false);
else if (step === "retire-guests") await guests(true);
else console.log("Usage: rollout.ts status|migrate|guests|retire-guests [--confirm] [--dev]");
