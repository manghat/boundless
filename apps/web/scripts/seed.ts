/**
 * The launch seed (spec #317). So far its only mode is `--rebuild`: build
 * Common Ground from every ready understanding in the chosen database, with
 * no pair limit, and print the counts. Understanding the seed corpus, the
 * spending caps and `--copy-from` come with #324.
 *
 *   SEED_DATABASE_URL=… bun --conditions=react-server --env-file=.env.local scripts/seed.ts --rebuild
 *
 * The database is named explicitly, never taken from DATABASE_URL. A rebuild
 * spends real Gemini calls (embedding new concepts, judging new pairs: about
 * $2–3 for the whole seed corpus, cents after one video), recorded as
 * `ai_usage` kind `common-ground`. Needs the Common Ground migration applied.
 */
import { parseArgs } from "node:util";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@/lib/db/schema";
import { commonGroundOps } from "@/lib/ai/common-ground";
import { rebuildCommonGround } from "@/lib/learning/common-ground-store";

const { values: args } = parseArgs({ options: { rebuild: { type: "boolean" } } });
const databaseUrl = process.env.SEED_DATABASE_URL;

if (!args.rebuild) {
  console.error("Nothing to do: the only mode so far is --rebuild.");
  process.exit(1);
}
if (!databaseUrl) {
  console.error("SEED_DATABASE_URL is not set: name the database to seed explicitly.");
  process.exit(1);
}
if (!process.env.GEMINI_API_KEY) {
  console.error("GEMINI_API_KEY is not set (run with --env-file=.env.local).");
  process.exit(1);
}

const sql = postgres(databaseUrl, { max: 2, prepare: false, onnotice: () => {} });
try {
  console.log(`Rebuilding Common Ground on ${new URL(databaseUrl).host} …`);
  const started = Date.now();
  const r = await rebuildCommonGround(drizzle(sql, { schema }), commonGroundOps(), { pairLimit: null });
  console.log(
    [
      `Rebuild ${r.rebuildId} finished in ${Math.round((Date.now() - started) / 1000)}s.`,
      `  video concepts:   ${r.concepts}`,
      `  embedded:         ${r.embedded}`,
      `  pairs judged:     ${r.pairsJudged}`,
      `  pairs left:       ${r.pairsLeft}`,
      `  Common Ideas:     ${r.commonIdeas}`,
      `  flagged:          ${r.flagged}`,
    ].join("\n"),
  );
} finally {
  await sql.end();
}
