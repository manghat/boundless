import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "../..");
const modelsModule = join(root, "lib/ai/models");

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

/** Imports the models module (by alias or relative path) or the Google provider, or calls Gemini's API itself. */
function reachesModelDirectly(path: string, source: string) {
  const code = source.replace(/import type [^;]+;/g, "");
  const importsModels = [...code.matchAll(/from "([^"]+)"/g)]
    .map((m) => m[1]!)
    .some((s) => s === "@/lib/ai/models" || s === "@ai-sdk/google" || (s.startsWith(".") && resolve(dirname(path), s) === modelsModule));
  return importsModels || /generativelanguage\.googleapis\.com/.test(code);
}

describe("the tutor seam", () => {
  it("is the only way app code reaches a model", () => {
    const offenders = ["app", "lib", "components"]
      .flatMap((d) => sources(join(root, d)))
      .map((p) => relative(root, p))
      .filter((p) => p !== "lib/ai/tutor.ts" && p !== "lib/ai/models.ts")
      .filter((p) => reachesModelDirectly(join(root, p), readFileSync(join(root, p), "utf8")));
    expect(offenders).toEqual([]);
  });
});
