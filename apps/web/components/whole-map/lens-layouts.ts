/**
 * The three lenses on the whole map, laid out. Pure and deterministic.
 *
 * - Pillars: each outcome a pillar; an idea as high as the reasoning beneath it.
 * - Petals: outcomes are petals of one flower; the more outcomes an idea
 *   serves, the nearer the centre it sits.
 * - Threads: outcomes are lanes; a shared idea sits in each lane it belongs
 *   to, joined by a thread.
 *
 * Every lens hands back one shape: where each idea sits (`pos`, used for
 * reasoning) and every mark to draw (`marks`; Threads draws a shared idea
 * once per lane).
 */
import type { WholeMap } from "@/lib/learning/learner-map-read";
import type { MapLens } from "@/lib/learning/schemas";
import { clamp, hash01, layoutPillars, relax, type Body, type Forces, type PillarsLayout, type Pt } from "./pillars-layout";

export type LensMark = { conceptId: string; outcomeId: string | null; at: Pt };
export type LensTitle = { outcomeId: string; x: number; y: number; anchor: "start" | "middle" | "end" };
export type Lane = { outcomeId: string; y: number; h: number; x0: number };

export type LensLayout = {
  lens: MapLens;
  w: number;
  h: number;
  dot: number;
  minD: number;
  pos: Record<string, Pt>;
  marks: LensMark[];
  titles: LensTitle[];
  pillars?: PillarsLayout;
  petals?: { cx: number; cy: number; R: number; anchors: Record<string, Pt> };
  lanes?: Lane[];
};

export function layoutLens(lens: MapLens, whole: WholeMap, width: number, height: number, forces: Forces = {}): LensLayout {
  if (lens === "petals") return layoutPetals(whole, width, height);
  if (lens === "threads") return layoutThreads(whole, width);
  const P = layoutPillars(whole, width, height, forces);
  return {
    lens,
    w: P.w,
    h: P.h,
    dot: P.dot,
    minD: P.minD,
    pos: P.pos,
    marks: whole.concepts.map((c) => ({ conceptId: c.id, outcomeId: null, at: P.pos[c.id]! })),
    titles: P.pillars.map((pl) => ({ outcomeId: pl.outcomeId, x: pl.x, y: pl.top - 6, anchor: "middle" })),
    pillars: P,
  };
}

function layoutPetals(whole: WholeMap, width: number, height: number): LensLayout {
  const w = Math.max(280, Math.round(width / 20) * 20);
  const h = Math.max(240, Math.round(height / 20) * 20);
  const R = Math.min(w, h) / 2 - 34;
  const cx = w / 2;
  const cy = h / 2;
  const n = Math.max(1, whole.outcomes.length);
  const minD = clamp(Math.sqrt((Math.PI * R * R * 0.5) / Math.max(8, whole.concepts.length)), 6, 26);
  const dot = clamp(minD * 0.3, 2.6, 7);
  const theta = new Map(whole.outcomes.map((o, i) => [o.id, -Math.PI / 2 + (i * 2 * Math.PI) / n]));
  const anchors = Object.fromEntries(whole.outcomes.map((o) => [o.id, { x: cx + R * 0.62 * Math.cos(theta.get(o.id)!), y: cy + R * 0.62 * Math.sin(theta.get(o.id)!) }]));
  const bodies: Body[] = whole.concepts.map((c) => {
    const k = c.outcomeIds.length;
    let ang: number;
    if (k === 1) ang = theta.get(c.outcomeIds[0]!)! + (hash01(c.id) - 0.5) * (Math.PI / n) * 0.9;
    else {
      const sx = c.outcomeIds.reduce((s, o) => s + Math.cos(theta.get(o)!), 0);
      const sy = c.outcomeIds.reduce((s, o) => s + Math.sin(theta.get(o)!), 0);
      ang = Math.hypot(sx, sy) < 1e-6 ? hash01(c.id) * Math.PI * 2 : Math.atan2(sy, sx);
    }
    // One outcome: out in its petal. Two: halfway in. Three or more: near the heart.
    const rad = k === 1 ? R * (0.6 + 0.36 * Math.sqrt(hash01(`${c.id}r`))) : k === 2 ? R * (0.32 + 0.1 * hash01(`${c.id}r`)) : R * (0.04 + 0.1 * hash01(`${c.id}r`));
    const tx = cx + rad * Math.cos(ang);
    const ty = cy + rad * Math.sin(ang);
    return { id: c.id, x: tx, y: ty, tx, ty, pull: k === 1 ? 0.5 : 1.8 };
  });
  relax(bodies, minD, 70, { x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R });
  const pos: Record<string, Pt> = Object.fromEntries(bodies.map((b) => [b.id, { x: b.x, y: b.y }]));
  const titles: LensTitle[] = whole.outcomes.map((o) => {
    const a = theta.get(o.id)!;
    const cos = Math.cos(a);
    return { outcomeId: o.id, x: cx + (R + 14) * cos, y: cy + (R + 14) * Math.sin(a) + 4, anchor: cos > 0.3 ? "start" : cos < -0.3 ? "end" : "middle" };
  });
  return {
    lens: "petals",
    w,
    h,
    dot,
    minD,
    pos,
    marks: whole.concepts.map((c) => ({ conceptId: c.id, outcomeId: null, at: pos[c.id]! })),
    titles,
    petals: { cx, cy, R, anchors },
  };
}

function layoutThreads(whole: WholeMap, width: number): LensLayout {
  const w = Math.max(280, Math.round(width / 20) * 20);
  const compact = w < 520;
  const dot = compact ? 4.2 : 6;
  const step = dot * 2 + 4;
  const x0 = compact ? 14 : 190;
  const cols = Math.max(4, Math.floor((w - x0 - 14) / step));
  const head = compact ? 26 : 0;
  const laneOf = new Map(whole.outcomes.map((o, i) => [o.id, i]));
  const sharedKey = (ids: string[]) => ids.map((o) => String(laneOf.get(o)).padStart(3, "0")).join("");
  const marks: LensMark[] = [];
  const pos: Record<string, Pt> = {};
  const lanes: Lane[] = [];
  let y = 8;
  for (const o of whole.outcomes) {
    const mine = whole.concepts.filter((c) => c.outcomeIds.includes(o.id));
    // Shared ideas first, grouped by which outcomes they share, so threads run straight down.
    const shared = mine.filter((c) => c.outcomeIds.length > 1).sort((a, b) => sharedKey(a.outcomeIds).localeCompare(sharedKey(b.outcomeIds)) || a.label.localeCompare(b.label));
    const ordered = [...shared, ...mine.filter((c) => c.outcomeIds.length === 1)];
    const rows = Math.max(1, Math.ceil(ordered.length / cols));
    const laneH = Math.max(compact ? 0 : 56, head + rows * step + 16);
    ordered.forEach((c, i) => {
      const at = { x: x0 + (i % cols) * step + step / 2, y: y + head + 8 + Math.floor(i / cols) * step + step / 2 };
      marks.push({ conceptId: c.id, outcomeId: o.id, at });
      pos[c.id] ??= at;
    });
    lanes.push({ outcomeId: o.id, y, h: laneH, x0 });
    y += laneH + 8;
  }
  const titles: LensTitle[] = lanes.map((l) => ({ outcomeId: l.outcomeId, x: compact ? 14 : 16, y: compact ? l.y + 19 : l.y + 26, anchor: "start" }));
  return { lens: "threads", w, h: Math.max(y, 120), dot, minD: step, pos, marks, titles, lanes };
}
