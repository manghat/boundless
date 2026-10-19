import { describe, expect, it } from "vitest";
import { samplePlan } from "@/lib/learning/fixtures";
import { computeLayout, type Layout } from "./layout";

const nodes = samplePlan.map.nodes.map((n) => ({ id: n.id, role: n.role, label: n.label }));
const edges = samplePlan.map.edges;

function boxes(l: Layout) {
  return [...l.nodes.values()].map((n) => ({
    id: n.id,
    x0: n.x - Math.max(n.r, n.labelW / 2),
    x1: n.x + Math.max(n.r, n.labelW / 2),
    y0: n.y - n.r,
    y1: n.y + n.r + (n.labelH ? 7 + n.labelH : 0),
  }));
}

describe("computeLayout", () => {
  for (const [w, h] of [
    [960, 540],
    [640, 460],
    [360, 520],
  ] as const) {
    it(`keeps every node and caption inside ${w}×${h} without overlaps`, () => {
      const l = computeLayout({ nodes, edges, width: w, height: h });
      const bs = boxes(l);
      for (const b of bs) {
        expect(b.x0).toBeGreaterThanOrEqual(0);
        expect(b.x1).toBeLessThanOrEqual(w);
        expect(b.y0).toBeGreaterThanOrEqual(0);
        expect(b.y1).toBeLessThanOrEqual(h);
      }
      for (let i = 0; i < bs.length; i++) {
        for (let j = i + 1; j < bs.length; j++) {
          const a = bs[i]!;
          const b = bs[j]!;
          const overlap = a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
          expect(overlap, `${a.id} overlaps ${b.id}`).toBe(false);
        }
      }
    });
  }

  it("is deterministic", () => {
    const a = computeLayout({ nodes, edges, width: 800, height: 500 });
    const b = computeLayout({ nodes, edges, width: 800, height: 500 });
    expect(a.normalized).toEqual(b.normalized);
  });

  it("puts prerequisites before the goal and next-level nodes beyond it", () => {
    const l = computeLayout({ nodes, edges, width: 960, height: 540 });
    const along = (id: string) => {
      const n = l.nodes.get(id)!;
      return (n.x - l.center.x) * l.dir.x + (n.y - l.center.y) * l.dir.y;
    };
    expect(along("pixel-activation-input")).toBeLessThan(along("pixel-to-digit-forward-pass"));
    expect(along("gradient-descent-training")).toBeGreaterThan(along("pixel-to-digit-forward-pass"));
  });

  it("keeps existing nodes close when the map grows", () => {
    const base = computeLayout({ nodes: nodes.slice(0, 6), edges, width: 900, height: 520 });
    const grown = computeLayout({ nodes, edges, width: 900, height: 520, previous: base.normalized });
    let moved = 0;
    for (const n of nodes.slice(0, 6)) {
      const a = base.nodes.get(n.id)!;
      const b = grown.nodes.get(n.id)!;
      moved = Math.max(moved, Math.hypot(a.x - b.x, a.y - b.y));
    }
    expect(moved).toBeLessThan(260);
  });

  it("handles empty and single-node maps", () => {
    expect(computeLayout({ nodes: [], edges: [], width: 400, height: 300 }).nodes.size).toBe(0);
    const one = computeLayout({ nodes: [nodes[0]!], edges: [], width: 400, height: 300 });
    expect(one.nodes.size).toBe(1);
  });
});
