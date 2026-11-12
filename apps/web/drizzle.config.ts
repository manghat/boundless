import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./lib/db/migrations",
  dialect: "postgresql",
  schemaFilter: ["broadly"],
  // The rollout script names its target explicitly. A bare `bun run db:migrate` goes to the dev database when one is set, never production by default.
  dbCredentials: { url: (process.env.DRIZZLE_DATABASE_URL ?? process.env.DEV_DATABASE_URL ?? process.env.DATABASE_URL)! },
});
