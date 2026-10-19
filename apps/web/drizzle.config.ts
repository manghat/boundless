import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./lib/db/migrations",
  dialect: "postgresql",
  schemaFilter: ["broadly"],
  dbCredentials: { url: process.env.DATABASE_URL! },
});
