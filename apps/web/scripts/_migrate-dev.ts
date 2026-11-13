import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
const sql = postgres(process.env.DEV_DATABASE_URL!, { max: 1, prepare: false, connect_timeout: 15, onnotice: () => {} });
try {
  await migrate(drizzle(sql), { migrationsFolder: "./lib/db/migrations" });
  console.log("migrated");
} catch (e: any) {
  console.log("ERR", e?.message, e?.cause?.message ?? "", e?.cause?.code ?? "");
}
await sql.end();
