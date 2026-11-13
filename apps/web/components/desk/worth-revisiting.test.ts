import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));
const { WorthRevisiting } = await import("./worth-revisiting");
const { dueDay } = await import("@/components/ui/remind-me");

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

  it("offers one session mixed across outcomes, or a Continue when one is open", () => {
    const html = renderToString(createElement(WorthRevisiting, { groups: [group("out_1", ["Activations"]), group("out_2", ["Weights"])] }));
    expect(html).toContain("Practise what&#x27;s due");
    const open = renderToString(createElement(WorthRevisiting, { groups: [], openHref: "/practice/prc_1" }));
    expect(open).toContain('href="/practice/prc_1"');
    expect(open).toContain("Carry on practising");
  });

  it("is absent when nothing is due", () => {
    expect(renderToString(createElement(WorthRevisiting, { groups: [] }))).toBe("");
  });

  it("stays, quietly, when practice is only coming later: room for Remind me", () => {
    const html = renderToString(createElement(WorthRevisiting, { groups: [], nextDueAt: "2026-11-19T09:30:00.000Z" }));
    expect(html).toContain("Worth revisiting");
    expect(html).not.toContain("<button");
  });
});

describe("dueDay", () => {
  const now = new Date(2026, 10, 13, 10, 0);
  it("says when, plainly", () => {
    expect(dueDay(new Date(2026, 10, 13, 18, 0), now)).toBe("later today");
    expect(dueDay(new Date(2026, 10, 14, 9, 0), now)).toBe("tomorrow");
    expect(dueDay(new Date(2026, 10, 19, 9, 0), now)).toBe(new Date(2026, 10, 19).toLocaleDateString(undefined, { weekday: "long" }));
    expect(dueDay(new Date(2026, 11, 3, 9, 0), now)).toMatch(/^on /);
  });
});
