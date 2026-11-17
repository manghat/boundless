import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { __broadlySql?: ReturnType<typeof postgres> };

/**
 * Production reads DATABASE_URL. Anywhere else (a local `bun run dev`, tests,
 * scripts) DEV_DATABASE_URL wins when it is set, so a local run never writes to
 * production by accident. Set BROADLY_USE_PRODUCTION_DB=1 to override on purpose.
 */
export function databaseUrl(env: Record<string, string | undefined> = process.env): string {
  const production = env.VERCEL_ENV === "production" || env.NODE_ENV === "production" || env.BROADLY_USE_PRODUCTION_DB === "1";
  const url = production ? env.DATABASE_URL : (env.DEV_DATABASE_URL ?? env.DATABASE_URL);
  if (!url) throw new Error("No database URL: set DEV_DATABASE_URL (local) or DATABASE_URL (production)");
  return url;
}

const sql = globalForDb.__broadlySql ?? postgres(databaseUrl(), { max: 5, prepare: false });
if (process.env.NODE_ENV !== "production") globalForDb.__broadlySql = sql;

export const db = drizzle(sql, { schema });
export * from "./schema";
