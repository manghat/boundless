/**
 * The clean-start wipe (spec #317, "The wipe"): empties a database's learning
 * data, keeping the Better Auth tables and the migrations journal so the owner
 * can still sign in and the seed can run as them.
 *
 * It must never run by accident: `runWipe` refuses unless given `--wipe`, stdin
 * is a terminal, and the database's host name is typed back exactly. There is
 * no flag that skips the typed confirmation.
 */
import type postgres from "postgres";

/** Tables in the `broadly` schema that a wipe never touches. */
export const KEPT_TABLES = ["user", "session", "account", "verification", "__drizzle_migrations"] as const;

export type TableCount = { table: string; rows: number };

export type WipeDeps = {
  argv: readonly string[];
  stdinIsTTY: boolean;
  databaseUrl: string | undefined;
  /** Row counts for every table the wipe would empty. */
  countRows: () => Promise<TableCount[]>;
  /** Asks a question at the terminal and returns what was typed. */
  ask: (question: string) => Promise<string>;
  /** Empties those tables, in one transaction. */
  wipe: () => Promise<void>;
  log: (line: string) => void;
};

export type WipeResult = { wiped: boolean; reason: string };

export async function runWipe(deps: WipeDeps): Promise<WipeResult> {
  const refuse = (reason: string): WipeResult => {
    deps.log(`Refusing to wipe: ${reason}`);
    return { wiped: false, reason };
  };
  if (!deps.argv.includes("--wipe")) return refuse("pass --wipe to wipe a database.");
  if (!deps.stdinIsTTY) return refuse("stdin isn't a terminal; the wipe must be confirmed by hand.");
  const host = hostOf(deps.databaseUrl);
  if (!host) return refuse("set WIPE_DATABASE_URL to the database to wipe.");

  const counts = await deps.countRows();
  deps.log(`Database host: ${host}`);
  deps.log("These tables will be emptied (rows now):");
  for (const { table, rows } of counts) deps.log(`  ${table.padEnd(28)} ${rows}`);
  deps.log(`Kept: ${KEPT_TABLES.join(", ")}.`);

  const typed = await deps.ask(`Type the host name (${host}) to wipe it: `);
  if (typed.trim() !== host) return refuse("the typed host didn't match.");

  await deps.wipe();
  deps.log(`Wiped ${counts.length} tables on ${host}.`);
  return { wiped: true, reason: "confirmed" };
}

function hostOf(url: string | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname || null;
  } catch {
    return null;
  }
}

type Sql = postgres.Sql | postgres.TransactionSql;

/** Base tables in the `broadly` schema the wipe empties: all but the kept ones. */
export async function tablesToWipe(sql: Sql): Promise<string[]> {
  const rows = await sql<{ table_name: string }[]>`
    select table_name from information_schema.tables
    where table_schema = 'broadly' and table_type = 'BASE TABLE'
    order by table_name`;
  const kept = new Set<string>(KEPT_TABLES);
  return rows.map((r) => r.table_name).filter((t) => !kept.has(t));
}

export async function countRows(sql: Sql): Promise<TableCount[]> {
  const counts: TableCount[] = [];
  for (const table of await tablesToWipe(sql)) {
    counts.push({ table, rows: await rowCount(sql, "broadly", table) });
  }
  return counts;
}

export async function rowCount(sql: Sql, schema: string, table: string): Promise<number> {
  const [row] = await sql<{ n: number }[]>`select count(*)::int as n from ${sql(schema)}.${sql(table)}`;
  return row?.n ?? 0;
}

/**
 * Empties every wiped table in one statement. Pass a transaction. No CASCADE:
 * if a kept table ever referenced a wiped one, the truncate fails instead of
 * reaching into the auth tables.
 */
export async function wipeLearningData(tx: postgres.TransactionSql): Promise<string[]> {
  const tables = await tablesToWipe(tx);
  if (!tables.length) return tables;
  const list = tables.map((t) => `"broadly"."${t.replaceAll('"', '""')}"`).join(", ");
  await tx.unsafe(`truncate table ${list} restart identity`);
  return tables;
}
