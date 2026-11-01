import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { agreement, binarySearch, derivative, rentCap } from "../fixtures/prototype";
import { interactive, type Figure, type Interactive, type SortOrMatch, type Stepper } from "../schema";
import { InteractiveView } from "./interactive-view";
import { moveItem, startingOrder } from "./sort-or-match";
import { stepperKey } from "./stepper";

const spec = <T extends Interactive>(raw: unknown) => interactive.parse(raw) as T;
const render = (w: Interactive) => renderToString(createElement(InteractiveView, { interactive: w })).replace(/<!-- -->/g, "");

describe("every widget", () => {
  const all = [spec(derivative), spec(binarySearch), spec(agreement)];

  it("shows its title and carries its description for a screen reader", () => {
    for (const w of all) {
      const html = render(w);
      expect(html).toContain(w.title);
      expect(html).toMatch(new RegExp(`<p id="([^"]+)" class="sr-only">${w.description}</p>`));
      const id = html.match(/<p id="([^"]+)" class="sr-only">/)![1]!;
      expect(html).toContain(`aria-describedby="${id}"`);
    }
  });

  it("cuts every transition when the learner prefers reduced motion", () => {
    let transitions = 0;
    for (const w of all) {
      for (const [, cls] of render(w).matchAll(/class="([^"]*)"/g)) {
        if (!/\btransition/.test(cls!)) continue;
        transitions++;
        expect(cls).toContain("motion-reduce:transition-none");
      }
    }
    expect(transitions).toBeGreaterThan(0);
  });
});

describe("the plot", () => {
  const html = render(spec(derivative));

  it("draws its curves on an SVG labelled for a screen reader", () => {
    expect(html).toContain('role="img"');
    expect(html.match(/<path /g)?.length).toBeGreaterThanOrEqual(3);
    expect(html).toContain("true tangent (slope = 2)");
  });

  it("gives each slider a label, a keyboard-operable range and a readout of its value", () => {
    expect(html).toMatch(/<label for="([^"]+)"[^>]*>gap h<\/label>/);
    expect(html).toMatch(/<input[^>]*type="range"[^>]*min="0.05"[^>]*max="2"[^>]*step="0.05"[^>]*value="1.5"/);
    expect(html).toMatch(/<output[^>]*>1.5<\/output>/);
  });

  it("works its readouts out at the starting values", () => {
    expect(html).toMatch(/secant slope<\/dt><dd[^>]*>3.5<\/dd>/);
  });

  it("puts units on readouts and sliders", () => {
    const rent = render(spec(rentCap));
    expect(rent).toMatch(/<output[^>]*>800 \$<\/output>/);
    expect(rent).toMatch(/Shortage<\/dt><dd[^>]*>50 k<\/dd>/); // demanded 75k, supplied 25k at a cap of $800
    expect(rent).toContain('aria-valuetext="800 $"');
  });
});

describe("the figure", () => {
  const w = spec<Figure>({
    kind: "figure", title: "An angle", caption: "Slide to open it.", description: "An angle that opens as you slide.", width: 200, height: 120,
    params: [{ name: "t", label: "turn", min: 10, max: 170, step: 10, value: 60, unit: "°" }],
    shapes: [
      { type: "rect", x: 10, y: 10, width: 180, height: 100, tone: "clay", fill: true },
      { type: "line", x1: 100, y1: 100, x2: 180, y2: 100, tone: "ink", arrow: true },
      { type: "arc", cx: 100, cy: 100, r: 30, from: 0, to: "t", tone: "ember" },
      { type: "text", x: 140, y: 80, text: "θ = ", value: "t", digits: 0, unit: "°", tone: "ember" },
    ],
  });
  const html = render(w);

  it("draws rects, arcs, arrowheads and text driven by a param", () => {
    expect(html).toMatch(/<rect x="10" y="10" width="180" height="100"/);
    expect(html).toMatch(/<path d="M130,100 A30,30 0 0 0 115,74.0[0-9]*"/); // 0° to 60° on a y-down canvas
    expect(html).toMatch(/<marker /);
    expect(html).toMatch(/marker-end="url\(#[^)]+\)"/);
    expect(html).toContain("θ = 60°");
  });

  it("gives its slider a label and a readout", () => {
    expect(html).toMatch(/<label[^>]*>turn<\/label>/);
    expect(html).toMatch(/<output[^>]*>60 °<\/output>/);
  });

  it("is a plain picture with no controls when it has no params", () => {
    const still = render({ ...w, params: [], shapes: w.shapes.filter((s) => s.type === "rect") });
    expect(still).not.toContain('type="range"');
    expect(still).toContain('role="img"');
  });
});

describe("the stepper", () => {
  const w = spec<Stepper>(binarySearch);
  const html = render(w);

  it("starts on the first state, with its note, and Back disabled", () => {
    expect(html).toContain("Look 1: Check midpoint 27.");
    expect(html).toContain("1 / 4");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Back<\/button>/);
    expect(html).toMatch(/<button(?![^>]*disabled="")[^>]*>Next<\/button>/);
  });

  it("says each item's mark in words, not only in colour", () => {
    expect(html).toContain('aria-label="27, mid, now"');
  });

  it("steps with the arrow keys, Home and End, and stays in range", () => {
    expect(stepperKey("ArrowRight", 0, 4)).toBe(1);
    expect(stepperKey("ArrowLeft", 0, 4)).toBe(0);
    expect(stepperKey("ArrowRight", 3, 4)).toBe(3);
    expect(stepperKey("End", 0, 4)).toBe(3);
    expect(stepperKey("Home", 2, 4)).toBe(0);
    expect(stepperKey("a", 2, 4)).toBeNull();
  });

  it("is a focusable region the keys work in", () => {
    expect(html).toMatch(/<div[^>]*tabindex="0"[^>]*aria-roledescription="stepper"/i);
  });
});

describe("sort or match", () => {
  it("in order mode, never starts solved, and the same way every time", () => {
    const items = ["watashi wa", "sushi o", "tabemasu"];
    const a = startingOrder(items, "seed");
    expect(a).not.toEqual(items);
    expect([...a].sort()).toEqual([...items].sort());
    expect(startingOrder(items, "seed")).toEqual(a);
  });

  it("moves an item up or down with a labelled button, and not past the ends", () => {
    expect(moveItem(["a", "b", "c"], 1, -1)).toEqual(["b", "a", "c"]);
    expect(moveItem(["a", "b", "c"], 2, 1)).toEqual(["a", "b", "c"]);
    const w = spec<SortOrMatch>({ kind: "sortOrMatch", title: "Word order", prompt: "Put them in order", description: "Three parts of a sentence to order.", mode: "order", order: ["watashi wa", "sushi o", "tabemasu"], pairs: null, explain: "x" });
    const html = render(w);
    expect(html).toContain('aria-label="Move tabemasu up"');
    expect(html).toContain('aria-label="Move tabemasu down"');
    expect(html).toContain("See how it sits");
  });

  it("in match mode, labels a choice for each left", () => {
    const html = render(spec(agreement));
    expect(html).toMatch(/<label for="([^"]+)"[^>]*>el gato \(masculine singular\)<\/label>/);
    expect(html.match(/<select/g)?.length).toBe(4);
  });
});
