import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "../..");

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

const reachesModelDirectly = (source: string) =>
  /from "(@\/lib\/ai\/models|@ai-sdk\/google)"/.test(source.replace(/import type [^;]+;/g, ""));

describe("the tutor seam", () => {
  it("is the only way app code reaches a model", () => {
    const offenders = ["app", "lib", "components"]
      .flatMap((d) => sources(join(root, d)))
      .map((p) => relative(root, p))
      .filter((p) => p !== "lib/ai/tutor.ts" && p !== "lib/ai/models.ts")
      .filter((p) => reachesModelDirectly(readFileSync(join(root, p), "utf8")));
    expect(offenders).toEqual([]);
  });
});
