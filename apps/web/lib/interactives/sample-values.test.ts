import { describe, expect, it } from "vitest";
import { sampleValues } from "./checks";
import { binarySearch, derivative } from "./fixtures/prototype";
import { interactive, type Interactive } from "./schema";

const spec = (raw: unknown): Interactive => interactive.parse(raw);
const value = (s: ReturnType<typeof sampleValues>, setting: string, of: string) => s.find((x) => x.setting === setting)?.values.find((v) => v.of === of)?.value;

describe("sample values for the teaching check", () => {
  const samples = sampleValues(spec(derivative));

  it("works each expression out at the default and at each slider's extremes", () => {
    expect(samples.map((s) => [s.setting, s.params])).toEqual([
      ["default", { h: 1.5 }],
      ["h at min", { h: 0.05 }],
      ["h at max", { h: 2 }],
    ]);
  });

  it("samples curves across the x axis, and gives markers and readouts", () => {
    // 1 + (2 + h)(x - 1) at h = 1.5, x = 2.5
    expect(value(samples, "default", 'curve 2 "line through both points" at x=2.5')).toBe(6.25);
    expect(value(samples, "h at min", 'readout "secant slope"')).toBe(2.05);
    expect(value(samples, "h at max", 'marker "(1+h, f(1+h))" x')).toBe(3);
    expect(value(samples, "h at max", 'marker "(1+h, f(1+h))" y')).toBe(9);
  });

  it("keeps the source expression next to each number, and skips plain numbers", () => {
    const d = samples[0]!.values;
    expect(d.find((v) => v.of === 'readout "secant slope"')?.expr).toBe("2 + h");
    expect(d.some((v) => v.of.startsWith('marker "(1, f(1))"'))).toBe(false);
  });

  it("rounds to 4 significant figures and gives null for a value that is not finite", () => {
    const fig = spec({
      kind: "figure", title: "t", caption: "c", description: "d", width: 100, height: 100,
      params: [{ name: "a", label: "slide", min: 0, max: 6, step: 1, value: 3 }],
      shapes: [
        { type: "text", x: 10, y: 50, text: "v = ", value: "1 / a", tone: "ink" },
        { type: "line", x1: 0, y1: 0, x2: "10 * a", y2: 5, tone: "ink" },
      ],
      readouts: [{ label: "third", expr: "1 / a" }],
    });
    const s = sampleValues(fig);
    expect(value(s, "default", 'readout "third"')).toBe(0.3333);
    expect(value(s, "a at min", "shape 1 (text) value")).toBeNull();
    expect(value(s, "a at max", "shape 2 (line) x2")).toBe(60);
  });

  it("has nothing to work out for a stepper", () => {
    expect(sampleValues(spec(binarySearch))).toEqual([]);
  });
});
