import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { wholeMapOf, type WholeMapSnapshot } from "@/lib/learning/learner-map-read";

vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => createElement("a", { href, ...rest }, children) }));

const { WholeMapView } = await import("./whole-map-view");
const { WholeMapGlimpse } = await import("./whole-map-glimpse");

function snapshot(): WholeMapSnapshot {
  const c = (key: string, label: string) => ({ id: `con_${key}`, key, label, definition: null, source: { kind: "migration" as const, outcomeId: "out_calc", nodeId: key } });
  const l = (outcomeId: string, key: string) => ({ id: `lnk_${outcomeId}_${key}`, outcomeId, conceptId: `con_${key}`, role: "core" as const, coverage: "covered" as const, wording: key, bloom: "understand" as const, attachmentId: null });
  const f = (key: string, n: number, statement: string) => ({ id: `fct_${key}_${n}`, conceptId: `con_${key}`, statement });
  return {
    concepts: [c("derivative", "Derivative"), c("chain", "Chain rule"), c("backprop", "Backpropagation")],
    edges: [],
    links: [l("out_calc", "derivative"), l("out_calc", "chain"), l("out_nn", "chain"), l("out_nn", "backprop")],
    progress: [{ conceptId: "con_derivative", state: "demonstrated", evidenceIds: [], updatedAt: "2026-10-01T00:00:00.000Z", outcomeId: "out_calc" }],
    outcomes: [
      { id: "out_calc", label: "Differentiate composite functions" },
      { id: "out_nn", label: "Explain how neural networks learn" },
    ],
    facts: [
      f("derivative", 1, "A derivative is a rate of change"),
      f("chain", 1, "Rates of change multiply through a composition"),
      f("chain", 2, "The chain rule differentiates a composition"),
      f("backprop", 1, "Backprop applies the chain rule layer by layer"),
    ],
    chains: [
      { id: "chn_1", premiseFactIds: ["fct_derivative_1", "fct_chain_1"], conclusionFactId: "fct_chain_2" },
      { id: "chn_2", premiseFactIds: ["fct_chain_2"], conclusionFactId: "fct_backprop_1" },
    ],
  };
}

const empty = wholeMapOf({ concepts: [], edges: [], links: [], progress: [], outcomes: [], facts: [], chains: [] });

describe("WholeMapView: the whole map through the Pillars lens", () => {
  it("stands a pillar for every region and draws every idea", () => {
    const html = renderToString(createElement(WholeMapView, { whole: wholeMapOf(snapshot()) }));
    expect(html).toContain("Differentiate composite functions");
    expect(html).toContain("Explain how neural networks learn");
    for (const label of ["Derivative", "Chain rule", "Backpropagation"]) expect(html).toContain(`aria-label="${label}`);
    expect(html).toContain("root");
  });

  it("opens a tapped concept into its Facts and the chains through it", () => {
    const html = renderToString(createElement(WholeMapView, { whole: wholeMapOf(snapshot()), initialSelected: "con_chain" }));
    expect(html).toContain("Facts under it");
    expect(html).toContain("Rates of change multiply through a composition");
    expect(html).toContain("Rests on");
    expect(html).toContain("A derivative is a rate of change");
    expect(html).toContain("Helps explain");
    expect(html).toContain("Backprop applies the chain rule layer by layer");
    expect(html).toContain("Stands on 1 step of reasoning");
    expect(html).not.toMatch(/score|streak|grade/i);
  });

  it("says plainly when there is no map yet", () => {
    const html = renderToString(createElement(WholeMapView, { whole: empty }));
    expect(html).toContain("Your whole map grows");
  });
});

describe("WholeMapGlimpse: the Desk's miniature of the lens", () => {
  it("opens the whole map", () => {
    const html = renderToString(createElement(WholeMapGlimpse, { whole: wholeMapOf(snapshot()) }));
    expect(html).toContain('href="/map"');
    expect(html).toContain("3 ideas");
    expect(html).toContain("2 outcomes");
    expect(html).toContain("1 idea belongs to more than one");
  });

  it("is absent before there is anything on the map", () => {
    expect(renderToString(createElement(WholeMapGlimpse, { whole: empty }))).toBe("");
  });
});
