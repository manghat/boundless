import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));
const { WorthRevisiting } = await import("./worth-revisiting");

const group = (outcomeId: string, concepts: string[], round = 1) => ({ outcomeId, outcomeLabel: "Read a neural net diagram", concepts, factIds: ["fct_1"], round });

describe("WorthRevisiting (server render)", () => {
  it("shows each outcome's due ideas and a warm line, as a way into practising them", () => {
    const html = renderToString(createElement(WorthRevisiting, { groups: [group("out_1", ["Activations", "Bias"]), group("out_2", ["Weights"], 2)] }));
    expect(html).toContain("Worth revisiting");
    expect(html).toContain("Activations and Bias");
    expect(html).toContain("Read a neural net diagram");
    expect(html).toContain("<button");
    expect(html).not.toMatch(/overdue|streak|\d+ due/i);
  });

  it("is absent when nothing is due", () => {
    expect(renderToString(createElement(WorthRevisiting, { groups: [] }))).toBe("");
  });
});
