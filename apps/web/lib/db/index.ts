import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { __broadlySql?: ReturnType<typeof postgres> };

const sql = globalForDb.__broadlySql ?? postgres(process.env.DATABASE_URL!, { max: 5, prepare: false });
if (process.env.NODE_ENV !== "production") globalForDb.__broadlySql = sql;

export const db = drizzle(sql, { schema });
export * from "./schema";
