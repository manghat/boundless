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
  alsoIn: [],
  onOpenChallenge: () => {},
  onClear: () => {},
};

// React separates text around interpolations with comment markers.
const text = (html: string) => html.replaceAll("<!-- -->", "");

describe("NodeInspector also-in", () => {
  it("marks an idea shared with other outcomes, linking to each", () => {
    const html = renderToString(
      createElement(NodeInspector, {
        ...base,
        alsoIn: [
          { outcomeId: "out_a", label: "Explain one neuron" },
          { outcomeId: "out_c", label: "Train a tiny net" },
        ],
      }),
    );
    expect(text(html)).toContain("Also in");
    expect(html).toContain('href="/o/out_a"');
    expect(html).toContain('href="/o/out_c"');
    expect(html).toContain("Train a tiny net");
  });

  it("says nothing when the idea is only in this outcome, and never offers a carry-over", () => {
    const html = renderToString(createElement(NodeInspector, base));
    expect(text(html)).not.toContain("Also in");
    expect(html).not.toContain("Count it here");
  });
});
