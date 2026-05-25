import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "fs";
import { join } from "path";

function collectSourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory() && entry !== "__tests__" && entry !== "node_modules") {
      files.push(...collectSourceFiles(full));
    } else if (entry.endsWith(".ts") && !entry.endsWith(".test.ts")) {
      files.push(full);
    }
  }
  return files;
}

describe("packages/domain dependency boundary", () => {
  it("imports nothing outside the package itself", () => {
    const srcDir = new URL("..", import.meta.url).pathname;
    const sourceFiles = collectSourceFiles(srcDir);
    const violations: string[] = [];

    for (const file of sourceFiles) {
      const content = readFileSync(file, "utf-8");
      const importLines = content
        .split("\n")
        .filter((line) => /^\s*import\s/.test(line));

      for (const line of importLines) {
        const match = line.match(/from\s+["']([^"']+)["']/);
        if (!match) continue;
        const specifier = match[1];
        if (!specifier) continue;
        // Allow relative imports and node builtins; reject anything else
        if (!specifier.startsWith(".") && !specifier.startsWith("node:")) {
          violations.push(`${file}: ${line.trim()}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
