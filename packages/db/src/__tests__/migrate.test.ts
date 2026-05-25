import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { defaultMigrationsFolder } from "../migrate.js";

describe("db:migrate entrypoint", () => {
  it("exposes the committed migrations folder", () => {
    const folder = defaultMigrationsFolder();
    expect(existsSync(folder)).toBe(true);
    expect(existsSync(join(folder, "0000_learning_resource_import_ledger.sql"))).toBe(true);
    expect(existsSync(join(folder, "meta", "_journal.json"))).toBe(true);
  });

  it("is wired as a bun script in packages/db/package.json", () => {
    const pkgPath = join(process.cwd(), "packages/db/package.json");
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as {
      scripts?: Record<string, string>;
    };
    expect(pkg.scripts?.["db:migrate"]).toBe("bun --env-file=../../.env run src/migrate.ts");
    expect(pkg.scripts?.["db:generate"]).toBe("drizzle-kit generate");
  });
});
