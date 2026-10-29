/**
 * The Pillars lens, laid out: each outcome is a faint pillar standing on one
 * ground line. An idea sits as high as the steps of reasoning beneath it
 * (roots at the foot); a shared idea stands between its outcomes' pillars.
 * Pure and deterministic, so the picture is the same on every load.
 */
import type { WholeMap } from "@/lib/learning/learner-map-read";

export type Pt = { x: number; y: number };
export type Pillar = { outcomeId: string; x: number; w: number; top: number; ground: number };
export type PillarsLayout = {
  w: number;
  h: number;
  /** A concept's dot radius. */
  dot: number;
  /** The closest two dots may sit. */
  minD: number;
  levels: number;
  /** The y of each height level's centre line; index 0 = roots. */
  levelY: number[];
  pos: Record<string, Pt>;
  pillars: Pillar[];
};

export const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/** A stable 0..1 from a string, so jitter is the same on every load. */
export function hash01(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) (h ^= s.charCodeAt(i)), (h = Math.imul(h, 16777619));
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  return ((h >>> 0) % 100000) / 100000;
}

export type Body = { id: string; x: number; y: number; tx: number; ty: number; pull: number };

export type Springs = { pairs: [number, number][]; k: number; rest: number };

/** Pull each dot toward its target (and toward the dots springs join it to), push apart any closer than minD, keep inside the box. */
export function relax(bodies: Body[], minD: number, iters: number, box: { x0: number; y0: number; x1: number; y1: number }, springs?: Springs) {
  for (let it = 0; it < iters; it++) {
    if (springs && springs.k > 0) {
      for (const [i, j] of springs.pairs) {
        const a = bodies[i]!;
        const c = bodies[j]!;
        const dx = c.x - a.x;
        const dy = c.y - a.y;
        const d = Math.hypot(dx, dy) || 0.001;
        if (d <= springs.rest) continue;
        const f = ((d - springs.rest) * springs.k * 0.5) / d;
        a.x += dx * f;
        a.y += dy * f;
        c.x -= dx * f;
        c.y -= dy * f;
      }
    }
    for (const p of bodies) {
      p.x += (p.tx - p.x) * 0.06 * p.pull;
      p.y += (p.ty - p.y) * 0.06 * p.pull;
    }
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i]!;
      for (let j = i + 1; j < bodies.length; j++) {
        const c = bodies[j]!;
        const dx = c.x - a.x;
        const dy = c.y - a.y;
        const d2 = dx * dx + dy * dy;
        if (d2 >= minD * minD) continue;
        const d = Math.sqrt(d2) || 0.001;
        const push = (minD - d) / 2;
        const ux = d < 0.01 ? 1 : dx / d;
        const uy = d < 0.01 ? 0 : dy / d;
        a.x -= ux * push;
        a.y -= uy * push;
        c.x += ux * push;
        c.y += uy * push;
      }
    }
    for (const p of bodies) {
      p.x = clamp(p.x, box.x0, box.x1);
      p.y = clamp(p.y, box.y0, box.y1);
    }
  }
}

/** The tuning drawer's forces: how far apart ideas sit (0.6–1.6) and how hard reasoning pulls them together (0–1). */
export type Forces = { spacing?: number; pull?: number; iterations?: number };

export function layoutPillars(whole: WholeMap, width: number, height: number, opts: Forces = {}): PillarsLayout {
  const w = Math.max(280, Math.round(width / 20) * 20);
  const h = Math.max(200, Math.round(height / 20) * 20);
  const m = 12;
  const topPad = 30;
  const bottomPad = 20;
  const plotH = h - topPad - bottomPad;
  const n = Math.max(1, whole.outcomes.length);
  const colW = (w - 2 * m) / n;
  const pillarW = colW * 0.84;
  const levels = Math.max(1, whole.levels);
  const stepY = plotH / levels;
  const perPillar = Math.max(8, whole.concepts.length / n);
  const baseD = clamp(Math.sqrt((plotH * pillarW * 0.5) / perPillar), 6, 26);
  const dot = clamp(baseD * 0.3, 2.6, 7);
  const minD = baseD * (opts.spacing ?? 1);
  const centre = new Map(whole.outcomes.map((o, i) => [o.id, m + (i + 0.5) * colW]));
  const levelY = Array.from({ length: levels }, (_, lvl) => h - bottomPad - (lvl + 0.5) * stepY);

  const bodies: Body[] = whole.concepts.map((c) => {
    const xs = c.outcomeIds.map((o) => centre.get(o)!);
    const cx = xs.reduce((a, b) => a + b, 0) / xs.length;
    const shared = c.outcomeIds.length > 1;
    const spread = shared ? pillarW * 0.25 : pillarW * 0.42;
    const tx = cx + (hash01(c.id) - 0.5) * 2 * spread;
    const ty = levelY[Math.min(c.depth, levels - 1)]!;
    return { id: c.id, x: tx, y: ty + (hash01(`${c.id}y`) - 0.5) * stepY * 0.5, tx, ty, pull: shared ? 1.8 : 1 };
  });
  const index = new Map(bodies.map((b, i) => [b.id, i]));
  const pairs = whole.chains.flatMap((ch) => ch.premiseConceptIds.map((p): [number, number] => [index.get(p)!, index.get(ch.conclusionConceptId)!]));
  relax(bodies, minD, opts.iterations ?? 70, { x0: m + dot, y0: topPad, x1: w - m - dot, y1: h - bottomPad }, { pairs, k: (opts.pull ?? 0) * 0.08, rest: minD * 1.6 });
  const pos: Record<string, Pt> = Object.fromEntries(bodies.map((b) => [b.id, { x: b.x, y: b.y }]));

  // Each pillar stands on its own roots and is as tall as the deepest reasoning in it.
  const pillars = whole.outcomes.map((o) => {
    const depths = whole.concepts.filter((c) => c.outcomeIds.includes(o.id)).map((c) => Math.min(c.depth, levels - 1));
    const deepest = depths.length ? Math.max(...depths) : 0;
    return { outcomeId: o.id, x: centre.get(o.id)!, w: pillarW, top: Math.max(topPad - 8, levelY[deepest]! - stepY * 0.7), ground: h - bottomPad + 6 };
  });
  return { w, h, dot, minD, levels, levelY, pos, pillars };
}
