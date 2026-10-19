import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WorthRevisiting } from "./worth-revisiting";

const due = (id: string, nodeLabel: string, round = 1) => ({ id, outcomeId: "out_1", outcomeLabel: "Read a neural net diagram", nodeId: id, nodeLabel, round });

describe("WorthRevisiting (server render)", () => {
  it("shows each due follow-up's node, outcome and a warm line, opening it in the workspace", () => {
    const html = renderToString(createElement(WorthRevisiting, { followUps: [due("fup_1", "Activations"), due("fup_2", "Bias", 2)] }));
    expect(html).toContain("Worth revisiting");
    expect(html).toContain("Activations");
    expect(html).toContain("Read a neural net diagram");
    expect(html).toContain("/o/out_1?followUp=fup_1");
    expect(html).not.toMatch(/overdue|streak/i);
  });

  it("is absent when nothing is due", () => {
    expect(renderToString(createElement(WorthRevisiting, { followUps: [] }))).toBe("");
  });
});
