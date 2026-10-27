/**
 * Where a region's neighbours sit: just past the region's rim, out along the
 * line from the heart through the idea each one links to, nudged apart so
 * none sits on another or on a region node. Pure geometry over a laid-out map.
 */
import type { RegionNeighbour } from "@/lib/learning/learner-map-read";
import type { Layout } from "./layout";
import type { Pt } from "./geometry";

export type PlacedNeighbour = RegionNeighbour & { at: Pt; from: Pt };

const MARGIN = 18;
const GAP = 34;

export function placeNeighbours(layout: Layout, neighbours: RegionNeighbour[]): PlacedNeighbour[] {
  const { width: w, height: h, center: c } = layout;
  const clamp = (p: Pt) => ({ x: Math.min(w - MARGIN, Math.max(MARGIN, p.x)), y: Math.min(h - MARGIN, Math.max(MARGIN, p.y)) });
  const rim = Math.max(...[...layout.nodes.values()].map((n) => Math.hypot(n.x - c.x, n.y - c.y) + n.r), 40);

  const placed = neighbours.flatMap((nb, i) => {
    const from = layout.nodes.get(nb.linkedTo);
    if (!from) return [];
    let dx = from.x - c.x;
    let dy = from.y - c.y;
    let d = Math.hypot(dx, dy);
    if (d < 1) {
      // linked to the heart itself: spread around it
      const a = (i / Math.max(1, neighbours.length)) * Math.PI * 2 - Math.PI / 2;
      dx = Math.cos(a);
      dy = Math.sin(a);
      d = 1;
    }
    const out = Math.max(d + GAP * 1.4, rim + GAP * 0.6);
    return [{ ...nb, from: { x: from.x, y: from.y }, at: clamp({ x: c.x + (dx / d) * out, y: c.y + (dy / d) * out }) }];
  });

  const solid = [...layout.nodes.values()];
  for (let round = 0; round < 40; round++) {
    for (const [i, a] of placed.entries()) {
      let px = 0;
      let py = 0;
      const push = (o: Pt, min: number) => {
        const vx = a.at.x - o.x;
        const vy = a.at.y - o.y;
        const dist = Math.hypot(vx, vy) || 0.01;
        if (dist >= min) return;
        px += (vx / dist) * (min - dist) * 0.5;
        py += (vy / dist) * (min - dist) * 0.5;
      };
      for (const [j, b] of placed.entries()) if (j !== i) push(b.at, GAP);
      for (const n of solid) push(n, n.r + GAP * 0.7);
      a.at = clamp({ x: a.at.x + px, y: a.at.y + py });
    }
  }
  return placed;
}
