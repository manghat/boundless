import { describe, expect, it } from "vitest";
import { samplePlan } from "@/lib/learning/fixtures";
import { computeLayout, contentBounds, fitLayout, fitViewBox, layoutFrame, SETTLE_BEAT_MS, SETTLE_QUIET_MS, settleDelay, type Layout } from "./layout";

const nodes = samplePlan.map.nodes.map((n) => ({ id: n.id, role: n.role, label: n.label }));
const edges = samplePlan.map.edges;

const positions = (l: Layout) => Object.fromEntries([...l.nodes.values()].map((n) => [n.id, { x: n.x, y: n.y }]));
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);

/** What the Living Map draws at a given container size. */
const shown = (w: number, h: number) => fitLayout(computeLayout({ nodes, edges, width: layoutFrame(w), height: layoutFrame(h) }), w, h);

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
    expect(positions(a)).toEqual(positions(b));
  });

  it("does not depend on the order nodes and edges arrive in", () => {
    const a = computeLayout({ nodes, edges, width: 960, height: 540 });
    const b = computeLayout({ nodes: [...nodes].reverse(), edges: [...edges].reverse(), width: 960, height: 540 });
    const shuffled = [...nodes].sort((x, y) => hash(x.id) - hash(y.id));
    const c = computeLayout({ nodes: shuffled, edges, width: 960, height: 540 });
    expect(positions(b)).toEqual(positions(a));
    expect(positions(c)).toEqual(positions(a));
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

  it("barely moves what is already there as nodes stream in one by one", () => {
    let prev: Layout | null = null;
    for (let k = 2; k <= nodes.length; k++) {
      const l = computeLayout({ nodes: nodes.slice(0, k), edges, width: 900, height: 520, previous: prev?.normalized });
      if (prev) {
        for (const n of prev.nodes.values()) {
          const m = l.nodes.get(n.id)!;
          expect(Math.hypot(n.x - m.x, n.y - m.y), `${n.id} at ${k} nodes`).toBeLessThan(90);
        }
      }
      const bs = boxes(l);
      for (let i = 0; i < bs.length; i++)
        for (let j = i + 1; j < bs.length; j++) {
          const a = bs[i]!;
          const b = bs[j]!;
          expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.id} overlaps ${b.id} at ${k} nodes`).toBe(false);
        }
      prev = l;
    }
  });

  it("handles empty and single-node maps", () => {
    expect(computeLayout({ nodes: [], edges: [], width: 400, height: 300 }).nodes.size).toBe(0);
    const one = computeLayout({ nodes: [nodes[0]!], edges: [], width: 400, height: 300 });
    expect(one.nodes.size).toBe(1);
  });
});

describe("layoutFrame + fitLayout", () => {
  it("snaps sizes to a stable grid", () => {
    for (let n = 200; n <= 1600; n++) {
      const f = layoutFrame(n);
      expect(f).toBeLessThanOrEqual(n);
      expect(f).toBeGreaterThan(n / 1.13);
      expect(layoutFrame(f)).toBe(f);
      expect(layoutFrame(n + 1)).toBeGreaterThanOrEqual(f);
    }
  });

  it("does not reshuffle the map for a small resize", () => {
    const a = shown(1000, 540);
    const b = shown(1016, 548);
    expect([layoutFrame(1000), layoutFrame(540)]).toEqual([layoutFrame(1016), layoutFrame(548)]);
    for (const n of a.nodes.values()) {
      const m = b.nodes.get(n.id)!;
      // a pure stretch: every node keeps its place relative to the frame
      expect(m.x / b.width).toBeCloseTo(n.x / a.width, 9);
      expect(m.y / b.height).toBeCloseTo(n.y / a.height, 9);
    }
  });

  it("keeps a stretched map inside its frame without overlaps", () => {
    for (const [w, h] of [
      [1110, 600],
      [700, 500],
      [400, 560],
    ] as const) {
      const bs = boxes(shown(w, h));
      for (const b of bs) {
        expect(b.x0).toBeGreaterThanOrEqual(0);
        expect(b.x1).toBeLessThanOrEqual(w);
        expect(b.y0).toBeGreaterThanOrEqual(0);
        expect(b.y1).toBeLessThanOrEqual(h);
      }
      for (let i = 0; i < bs.length; i++)
        for (let j = i + 1; j < bs.length; j++) {
          const a = bs[i]!;
          const b = bs[j]!;
          expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.id} overlaps ${b.id}`).toBe(false);
        }
    }
  });
});

describe("settleDelay", () => {
  it("never settles while the caller says the map is still growing, however long the gap", () => {
    expect(settleDelay(true)).toBeNull();
  });

  it("settles a short beat after growth ends", () => {
    expect(settleDelay(false)).toBe(SETTLE_BEAT_MS);
    expect(SETTLE_BEAT_MS).toBeLessThan(SETTLE_QUIET_MS);
  });

  it("falls back to a quiet spell when the caller doesn't say", () => {
    expect(settleDelay(undefined)).toBe(SETTLE_QUIET_MS);
  });
});

describe("framing a small map tile to its content", () => {
  for (const [w, h] of [
    [272, 224],
    [272, 176],
    [448, 448],
    [180, 320],
  ] as const) {
    it(`shows every node and caption inside a ${w}×${h} box`, () => {
      // Laid out at least 320 tall, as a filled map is, then framed to fit the box.
      const lh = Math.max(320, h);
      const l = fitLayout(computeLayout({ nodes, edges, width: layoutFrame(w), height: layoutFrame(lh) }), w, lh);
      const vb = fitViewBox(contentBounds(l), w, h);
      expect(vb.width / vb.height).toBeCloseTo(w / h, 5);
      for (const b of boxes(l)) {
        expect(b.x0).toBeGreaterThanOrEqual(vb.x);
        expect(b.x1).toBeLessThanOrEqual(vb.x + vb.width);
        expect(b.y0).toBeGreaterThanOrEqual(vb.y);
        expect(b.y1).toBeLessThanOrEqual(vb.y + vb.height);
      }
    });
  }

  it("never zooms in on a sparse map", () => {
    expect(fitViewBox({ x: 100, y: 100, width: 40, height: 40 }, 200, 100)).toEqual({ x: 20, y: 70, width: 200, height: 100 });
  });
});
