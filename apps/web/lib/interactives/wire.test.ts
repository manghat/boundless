import { zodSchema } from "ai";
import { describe, expect, it } from "vitest";
import { checkInteractive } from "./checks";
import { derivative, seasonsBeam } from "./fixtures/prototype";
import { fromWire, wireInteractive } from "./wire";

/** Every array schema in a JSON schema whose `items` is a list (a draft-07 tuple), which Gemini rejects. */
function tuples(node: unknown, path = "$"): string[] {
  if (!node || typeof node !== "object") return [];
  if (Array.isArray(node)) return node.flatMap((n, i) => tuples(n, `${path}[${i}]`));
  const own = Array.isArray((node as { items?: unknown }).items) ? [path] : [];
  return [...own, ...Object.entries(node).flatMap(([k, v]) => tuples(v, `${path}.${k}`))];
}

/** The kit's polygon points, as the model writes them on the wire. */
function toWirePoints(raw: Record<string, unknown>) {
  const shapes = (raw.shapes as Record<string, unknown>[]).map((s) =>
    s.type === "polygon" ? { ...s, points: (s.points as unknown[][]).map(([x, y]) => ({ x, y })) } : s,
  );
  return { ...raw, shapes };
}

describe("the interactive on the wire", () => {
  it("converts to a response schema with no tuples", async () => {
    expect(tuples(await zodSchema(wireInteractive).jsonSchema)).toEqual([]);
  });

  it("reads polygon points written as {x, y} back into the kit's pairs", () => {
    const wire = wireInteractive.parse(toWirePoints(seasonsBeam));
    const kit = fromWire(wire);
    expect(kit.kind).toBe("figure");
    const polygon = kit.kind === "figure" ? kit.shapes.find((s) => s.type === "polygon") : undefined;
    expect(polygon).toEqual(seasonsBeam.shapes && (seasonsBeam.shapes as Record<string, unknown>[]).find((s) => s.type === "polygon"));
  });

  it("leaves the caps Gemini can't serve to the kit's own check", () => {
    const tooMany = { ...derivative, kind: "figure", width: 100, height: 100, params: [], shapes: Array.from({ length: 41 }, () => ({ type: "circle", cx: 50, cy: 50, r: 5, tone: "ink" })) };
    const wire = wireInteractive.parse(tooMany);
    expect(checkInteractive(fromWire(wire))).toMatchObject({ ok: false });
  });

  it("passes everything else through as it is", () => {
    const wire = wireInteractive.parse(derivative);
    expect(checkInteractive(fromWire(wire))).toMatchObject({ ok: true });
  });
});
