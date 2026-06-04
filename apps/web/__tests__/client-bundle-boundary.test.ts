import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("client bundle boundaries", () => {
  it("keeps ResourceWorkbench from runtime-importing AI task modules", () => {
    const source = readFileSync(
      new URL("../components/resource-workbench.tsx", import.meta.url),
      "utf8",
    );

    const aiTaskImports = source
      .split(";")
      .map((statement) => statement.trim())
      .filter((statement) => statement.includes('from "@broadly/ai-tasks"'));

    expect(aiTaskImports).not.toEqual([]);
    expect(aiTaskImports.every((statement) => statement.startsWith("import type"))).toBe(
      true,
    );
  });
});
