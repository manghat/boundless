/**
 * Small, pure geometry + determinism helpers for the Living Map.
 */
import type { RelationshipType } from "@/lib/learning/schemas";

export type Pt = { x: number; y: number };

/** FNV-1a → a stable float in [0, 1). The map must never jump between renders. */
export function hash01(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  return ((h >>> 0) % 100000) / 100000;
}

export const round1 = (n: number) => Math.round(n * 10) / 10;

/** Which edge types carry an arrowhead (direction matters) — see EDGE_STYLE. */
export const ARROW_TYPES: ReadonlySet<RelationshipType> = new Set(["prerequisite", "supports", "next-level"]);

export type EdgeGeometry = {
  d: string;
  /** Point on the curve at t = 0.5, for type captions. */
  mid: Pt;
};

/**
 * A gently bowed quadratic between two nodes. The bow is seeded from the edge
 * key so every edge keeps its personality across renders. Endpoints stop at the
 * node rims (plus a little air) so arrowheads read cleanly.
 */
export function edgeGeometry(a: Pt, b: Pt, ra: number, rb: number, bow: number, arrow: boolean): EdgeGeometry {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = (a.x + b.x) / 2 + nx * bow * len;
  const cy = (a.y + b.y) / 2 + ny * bow * len;

  const toward = (from: Pt, ctrl: Pt, dist: number): Pt => {
    const vx = ctrl.x - from.x;
    const vy = ctrl.y - from.y;
    const l = Math.hypot(vx, vy) || 1;
    return { x: from.x + (vx / l) * dist, y: from.y + (vy / l) * dist };
  };
  const ctrl = { x: cx, y: cy };
  // If the nodes overlap there is nothing sensible to draw.
  if (len < ra + rb + 4) return { d: "", mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
  const s = toward(a, ctrl, ra + 3);
  const e = toward(b, ctrl, rb + (arrow ? 5 : 3));
  const mx = 0.25 * s.x + 0.5 * cx + 0.25 * e.x;
  const my = 0.25 * s.y + 0.5 * cy + 0.25 * e.y;
  return {
    d: `M${round1(s.x)} ${round1(s.y)}Q${round1(cx)} ${round1(cy)} ${round1(e.x)} ${round1(e.y)}`,
    mid: { x: mx, y: my },
  };
}

/** Greedy word wrap for SVG labels. Never breaks inside a word. */
export function wrapLabel(text: string, maxChars: number, maxLines = 3): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    if (!line) line = w;
    else if ((line + " " + w).length <= maxChars) line += " " + w;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1]!.replace(/[\s.,;:]*$/, "") + "…";
    return kept;
  }
  return lines;
}
