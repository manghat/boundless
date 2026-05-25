import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { migrate } from "drizzle-orm/neon-serverless/migrator";
import { createNeonDatabase } from "./postgres-learning-resource-import-store.js";

export interface RunMigrationsOptions {
  readonly databaseUrl: string;
  readonly migrationsFolder?: string;
}

export async function runMigrations(options: RunMigrationsOptions): Promise<void> {
  const db = createNeonDatabase(options.databaseUrl);
  await migrate(db, {
    migrationsFolder: options.migrationsFolder ?? defaultMigrationsFolder(),
  });
}

export function defaultMigrationsFolder(): string {
  return resolve(dirname(fileURLToPath(import.meta.url)), "..", "migrations");
}

const isDirectInvocation =
  typeof process !== "undefined" &&
  Array.isArray(process.argv) &&
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileUrl(process.argv[1]);

if (isDirectInvocation) {
  const databaseUrl = process.env["DATABASE_URL"];
  if (!databaseUrl) {
    console.error("DATABASE_URL is not set. Migrations cannot run.");
    process.exit(1);
  }
  runMigrations({ databaseUrl })
    .then(() => {
      console.log("Migrations applied successfully.");
    })
    .catch((error) => {
      console.error("Migration failed:", error);
      process.exit(1);
    });
}

function pathToFileUrl(path: string): string {
  if (path.startsWith("file://")) return path;
  const absolute = resolve(path);
  return `file://${absolute}`;
}
