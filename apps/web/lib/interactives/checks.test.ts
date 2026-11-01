import { describe, expect, it } from "vitest";
import { checkInteractive } from "./checks";
import { agreement, binarySearch, derivative, pendulumMass, punnett, rentCap, seasonsBeam, wordOrder } from "./fixtures/prototype";

const reasons = (raw: unknown) => {
  const r = checkInteractive(raw);
  return r.ok ? [] : r.reasons;
};
const passes = (raw: unknown) => expect(reasons(raw)).toEqual([]);
const failsWith = (raw: unknown, pattern: RegExp) => expect(reasons(raw).join("\n")).toMatch(pattern);
const clone = <T>(x: T): T => structuredClone(x);

describe("the zod check", () => {
  it("passes the prototype's good specs through, parsed", () => {
    const r = checkInteractive(derivative);
    expect(r.ok && r.interactive.kind).toBe("plot");
    for (const w of [rentCap, binarySearch, punnett, agreement]) passes(w);
  });

  it("rejects a two-state stepper: a stepper needs at least 3 states", () => {
    failsWith(wordOrder, /zod states/);
  });

  it("rejects a widget with no screen-reader description", () => {
    const { description: _, ...bare } = derivative;
    failsWith(bare, /zod description/);
  });

  it("rejects an unknown kind, and anything that isn't an object", () => {
    failsWith({ ...derivative, kind: "scene" }, /zod kind/);
    failsWith(null, /zod/);
  });

  it("caps params at 3 and figure shapes at 40", () => {
    const p = { name: "a", label: "a", min: 0, max: 1, step: 0.1, value: 0.5 };
    const params = ["a", "b", "c", "d"].map((name) => ({ ...p, name, label: name }));
    failsWith({ ...derivative, params }, /zod params/);
    const dot = { type: "circle", cx: 10, cy: 10, r: 2, tone: "ink" };
    const figure = { kind: "figure", title: "t", caption: "c", description: "d", width: 100, height: 100, params: [], shapes: Array(41).fill(dot) };
    failsWith(figure, /zod shapes/);
    passes({ ...figure, shapes: Array(40).fill(dot) });
  });
});

describe("the stepper check", () => {
  it("wants one structure stepping through: the same item count in every state", () => {
    const w = clone(binarySearch) as { states: { items: unknown[] }[] };
    w.states[2]!.items.pop();
    failsWith(w, /different item counts/);
  });

  it("wants every state to highlight something and not repeat the one before", () => {
    const w = clone(punnett) as { states: { items: { mark: string }[] }[] };
    for (const it of w.states[1]!.items) it.mark = "plain";
    failsWith(w, /state 2 highlights nothing/);
    const r = clone(punnett) as { states: unknown[] };
    r.states[2] = structuredClone(r.states[1]);
    failsWith(r, /state 3 repeats state 2/);
  });

  it("wants columns for a grid", () => {
    failsWith({ ...punnett, columns: null }, /grid layout needs columns/);
  });
});

describe("the sortOrMatch check", () => {
  const order = { kind: "sortOrMatch", title: "t", prompt: "Put them in order", description: "d", mode: "order", order: ["watashi wa", "sushi o", "tabemasu"], pairs: null, explain: "x" };

  it("passes at least 3 distinct items to order", () => passes(order));

  it("rejects items that look the same, ignoring case and spaces", () => {
    failsWith({ ...order, order: ["a", "b", " A "] }, /order items must be unique/);
  });

  it("rejects too few items for the mode", () => {
    failsWith({ ...order, order: ["a", "b"] }, /at least 3 items/);
    failsWith({ ...agreement, pairs: [{ left: "a", right: "b" }] }, /at least 2 pairs/);
  });

  it("rejects a match whose lefts or rights repeat, which would make the answer ambiguous", () => {
    const pairs = [
      { left: "el gato", right: "negro" },
      { left: "el perro", right: "negro" },
    ];
    failsWith({ ...agreement, pairs }, /rights must be unique/);
  });
});

describe("the plot check", () => {
  it("passes the derivative and rent-cap plots at every slider setting", () => {
    passes(derivative);
    passes(rentCap);
  });

  it("rejects an expression outside the whitelist", () => {
    const w = clone(derivative) as { curves: { expr: string }[] };
    w.curves[0]!.expr = "log(x)";
    failsWith(w, /curve 1: "log\(x\)" unknown function "log"/);
  });

  it("rejects a curve that is undefined over much of the chart at some slider setting", () => {
    const w = clone(derivative) as { curves: { expr: string }[] };
    w.curves[1]!.expr = "sqrt(x - 4 * h)";
    failsWith(w, /curve 2 .* undefined over/);
  });

  it("rejects a curve that is off the chart at the default setting", () => {
    const w = clone(derivative) as { curves: { expr: string }[] };
    w.curves[2]!.expr = "x + 50";
    failsWith(w, /curve 3 .* off the chart at the default/);
  });

  it("rejects a marker that is not finite at some slider setting, or off the chart at the default", () => {
    const w = clone(derivative) as { markers: { x: unknown; y: unknown }[] };
    w.markers[1]!.y = "1 / (h - 2)";
    failsWith(w, /marker 2 .* not finite at h=2/);
    const off = clone(derivative) as { markers: { x: unknown; y: unknown }[] };
    off.markers[0]!.x = 20;
    failsWith(off, /marker 1 .* off the chart at the default/);
  });

  it("rejects a readout that is not finite at some slider setting", () => {
    const w = clone(rentCap) as { readouts: { expr: string }[] };
    w.readouts[0]!.expr = "1 / (cap - 1000)";
    failsWith(w, /readout 1 .* not finite at cap=1000/);
  });

  it("rejects bad axes and bad sliders", () => {
    failsWith({ ...derivative, x: { label: "x", min: 2, max: 1 } }, /x axis/);
    const p = (over: object) => ({ ...derivative, params: [{ name: "h", label: "gap h", min: 0.05, max: 2, step: 0.05, value: 1.5, ...over }] });
    failsWith(p({ value: 3 }), /value outside/);
    failsWith(p({ step: 5 }), /step bigger than the range/);
    failsWith(p({ name: "x" }), /reserved/);
    failsWith(p({ name: "sin" }), /reserved/);
  });
});

describe("the figure check", () => {
  it("rejects the off-canvas seasons beam: a shape runs off the canvas at the default setting", () => {
    failsWith(seasonsBeam, /shape 2 \(polygon\) runs off the canvas at the default setting/);
  });

  it("lets a shape clip at another setting, but not vanish", () => {
    const fig = (cx: string) => ({
      kind: "figure", title: "t", caption: "c", description: "d", width: 200, height: 100,
      params: [{ name: "a", label: "slide", min: 0, max: 10, step: 1, value: 0 }],
      shapes: [{ type: "circle", cx, cy: 50, r: 10, tone: "ink" }],
    });
    passes(fig("100 + 10 * a")); // at a=10 the circle sits on the right edge, half clipped
    failsWith(fig("100 + 40 * a"), /shape 1 \(circle\) leaves the canvas at a=/);
  });

  it("knows the new shapes: rect, arc with an arrowhead, and text driven by a param", () => {
    const w = {
      kind: "figure", title: "Angle", caption: "c", description: "An angle that opens as you slide.", width: 200, height: 120,
      params: [{ name: "t", label: "turn", min: 10, max: 170, step: 10, value: 60, unit: "°" }],
      shapes: [
        { type: "rect", x: 10, y: 10, width: 180, height: 100, tone: "clay", fill: true },
        { type: "line", x1: 100, y1: 100, x2: "100 + 80 * cos(t * pi / 180)", y2: "100 - 80 * sin(t * pi / 180)", tone: "ink", arrow: true },
        { type: "arc", cx: 100, cy: 100, r: 30, from: 0, to: "t", tone: "ember", arrow: true },
        { type: "text", x: 140, y: 80, text: "θ = ", value: "t", digits: 0, unit: "°", tone: "ember" },
      ],
    };
    passes(w);
    const off = structuredClone(w);
    off.shapes[0] = { type: "rect", x: 10, y: 10, width: 300, height: 100, tone: "clay", fill: true };
    failsWith(off, /shape 1 \(rect\) runs off the canvas at the default/);
  });

  it("rejects a shape too small to see at the default setting", () => {
    const w = {
      kind: "figure", title: "t", caption: "c", description: "d", width: 100, height: 100, params: [],
      shapes: [{ type: "rect", x: 10, y: 10, width: 0, height: 20, tone: "ink" }],
    };
    failsWith(w, /shape 1 \(rect\) has no size at the default/);
  });

  it("rejects text whose value is not finite", () => {
    const w = {
      kind: "figure", title: "t", caption: "c", description: "d", width: 100, height: 100,
      params: [{ name: "a", label: "slide", min: 0, max: 2, step: 1, value: 1 }],
      shapes: [{ type: "text", x: 10, y: 50, text: "v = ", value: "1 / a", tone: "ink" }],
    };
    failsWith(w, /shape 1 \(text\) not finite at a=0/);
  });
});

describe("the params-change-something check", () => {
  it("rejects the no-op mass slider", () => {
    failsWith(pendulumMass, /param m \("Bob Mass"\) changes nothing/);
  });

  it("allows it when the teaching names it as the contrast", () => {
    const w = clone(pendulumMass) as { params: { name: string; contrast?: boolean }[] };
    w.params[0]!.contrast = true;
    passes(w);
  });

  it("rejects a param marked as the contrast that does change something", () => {
    const w = clone(derivative) as { params: { contrast?: boolean }[] };
    w.params[0]!.contrast = true;
    failsWith(w, /param h .* marked as the contrast but changes/);
  });

  it("counts a figure's shapes and param-driven text as change, but not a bare echo of the slider", () => {
    const fig = () => ({
      kind: "figure", title: "t", caption: "c", description: "d", width: 100, height: 100,
      params: [{ name: "a", label: "slide", min: 0, max: 2, step: 1, value: 1 }],
      shapes: [{ type: "text", x: "10 + 20 * a", y: 50, text: "here", tone: "ink" }],
      readouts: [{ label: "slide", expr: "a" }],
    });
    passes(fig());
    passes({ ...fig(), shapes: [{ type: "text", x: 10, y: 50, text: "twice a is ", value: "2 * a", tone: "ink" }] });
    failsWith({ ...fig(), shapes: [{ type: "text", x: 10, y: 50, text: "a is ", value: "a", tone: "ink" }] }, /param a .* changes nothing/);
  });
});
