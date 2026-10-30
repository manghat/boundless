import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { UntangleStep } from "@/lib/learning/untangle";
import { HtmlInteractiveSlot } from "./html-interactive";

const teaching = { resolution: "r", fact: "Softmax makes every weight positive.", because: "b", steps: [], check: { question: "q?", vocab: [] } };
const step = (extra: Partial<UntangleStep> = {}): UntangleStep => ({ stopKey: "softmax", factSlug: "a", hunch: { prompt: "a?", answer: "" }, teaching, check: null, judgement: null, ...extra });
const srcdoc = { kind: "srcdoc" } as const;
const render = (s: UntangleStep, opts: { frame?: typeof srcdoc | { kind: "origin"; origin: string } | null; gaveUp?: boolean } = {}) =>
  renderToStaticMarkup(h(HtmlInteractiveSlot, { step: s, frame: opts.frame === undefined ? srcdoc : opts.frame, gaveUp: opts.gaveUp ?? false }));

describe("a generated-HTML interactive under a teaching", () => {
  it("shows a placeholder while it builds", () => {
    expect(render(step({ htmlPending: true }))).toContain("Building something you can play with…");
  });

  it("shows the built interactive in its sandboxed frame", () => {
    const html = render(step({ htmlInteractive: "<!doctype html><html><body><p>poke me</p></body></html>" }));
    expect(html).toContain("<iframe");
    expect(html).toContain('sandbox="allow-scripts"');
    expect(html).toContain("poke me");
    expect(html).not.toContain("Building something");
  });

  it("loads the separate sandbox origin, not srcdoc, when one is set", () => {
    const html = render(step({ htmlInteractive: "<html><p>poke me</p></html>" }), { frame: { kind: "origin", origin: "https://sandbox.example" } });
    expect(html).toContain('src="https://sandbox.example/"');
    expect(html).not.toContain("srcdoc");
  });

  it("says plainly when a build failed, and when the page stopped waiting on one", () => {
    expect(render(step({ htmlDropped: { reason: "vision", detail: "labels overlap" } }))).toContain("Couldn’t build this one.");
    expect(render(step({ htmlPending: true }), { gaveUp: true })).toContain("Couldn’t build this one.");
  });

  it("says nothing when it was skipped for the learner's pool, or nothing was tried", () => {
    expect(render(step({ htmlDropped: { reason: "budget", detail: "pool" } }))).toBe("");
    expect(render(step())).toBe("");
  });

  it("shows nothing with the fallback off, whatever the step holds", () => {
    expect(render(step({ htmlPending: true }), { frame: null })).toBe("");
    expect(render(step({ htmlInteractive: "<html></html>" }), { frame: null })).toBe("");
  });
});
