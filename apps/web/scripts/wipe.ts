/**
 * The clean-start wipe (spec #317). Empties every table in the `broadly`
 * schema except the Better Auth tables (user, session, account, verification)
 * and the migrations journal, in one transaction. The owner's account stays.
 *
 *   WIPE_DATABASE_URL=… bun scripts/wipe.ts --wipe
 *
 * Take a Neon restore point of that database first. The database is named
 * explicitly, never taken from DATABASE_URL. It prints the host and row counts,
 * then asks for the host name, typed exactly at a terminal. It refuses without
 * --wipe, when stdin isn't a terminal, or on any other answer. No flag skips
 * the question.
 */
import { createInterface } from "node:readline/promises";
import postgres from "postgres";
import { countRows, runWipe, wipeLearningData } from "@/lib/db/wipe";

const databaseUrl = process.env.WIPE_DATABASE_URL;
const sql = databaseUrl ? postgres(databaseUrl, { max: 1, prepare: false, onnotice: () => {} }) : null;

try {
  const result = await runWipe({
    argv: process.argv.slice(2),
    stdinIsTTY: process.stdin.isTTY === true,
    databaseUrl,
    countRows: () => countRows(sql!),
    ask: async (question) => {
      const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
      try {
        return await rl.question(question);
      } finally {
        rl.close();
      }
    },
    wipe: async () => {
      await sql!.begin((tx) => wipeLearningData(tx));
    },
    log: (line) => console.log(line),
  });
  if (!result.wiped) process.exitCode = 1;
} finally {
  await sql?.end();
}
