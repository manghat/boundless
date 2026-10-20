import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { MapNode } from "@/lib/learning/schemas";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => createElement("a", { href, ...rest }, children),
}));

const { NodeInspector } = await import("./node-inspector");

const node: MapNode = { id: "weights", label: "Weights", description: "", role: "core", bloom: "understand", coverage: "covered" };
const base = {
  node,
  state: "engaged" as const,
  entries: [],
  outcomeId: "out_b",
  gap: undefined,
  challenges: [],
  carryOver: null,
  carriedFrom: undefined,
  onCarryOver: async () => {},
  onOpenChallenge: () => {},
  onClear: () => {},
};

describe("NodeInspector carry-over", () => {
  it("offers to count a concept shown in another outcome", () => {
    const html = renderToString(
      createElement(NodeInspector, {
        ...base,
        carryOver: {
          conceptId: "weights",
          label: "Weights",
          state: "demonstrated",
          evidenceIds: ["evd_1"],
          outcomeId: "out_a",
          reachedAt: "2026-10-01T00:00:00.000Z",
          outcomeLabel: "Explain one neuron",
        },
      }),
    );
    // React separates text around interpolations with comment markers.
    expect(html.replaceAll("<!-- -->", "")).toContain("You showed this in ‘Explain one neuron’. Count it here?");
    expect(html).toContain("Count it here");
  });

  it("shows where accepted carry-over came from", () => {
    const html = renderToString(
      createElement(NodeInspector, { ...base, state: "demonstrated", carriedFrom: { outcomeId: "out_a", outcomeLabel: "Explain one neuron" } }),
    );
    expect(html).toContain('href="/o/out_a"');
    expect(html).toContain("Explain one neuron");
    expect(html).not.toContain("Count it here?");
  });
});
