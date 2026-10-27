/** PROTOTYPE (throwaway) — deterministic layouts for the three whole-map variants and the workspace. */
import { CONCEPTS, CONCEPT_BY_ID, EDGES, OUTCOMES, STACK_PAIRS, membersOf, type Concept } from "./data";

export type Variant = "A" | "B" | "C";
export type Pt = { x: number; y: number };
export const VARIANTS: { key: Variant; name: string; idea: string }[] = [
  { key: "A", name: "Washes", idea: "Outcomes are soft pools of colour on one canvas; shared ideas sit where the pools overlap." },
  { key: "B", name: "Petals", idea: "Outcomes are petals of one flower; the more outcomes an idea serves, the nearer the centre it sits." },
  { key: "C", name: "Threads", idea: "Outcomes are lanes; a shared idea sits in each lane it belongs to, joined by a thread. Quiet until asked." },
];

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
export function hash01(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) (h ^= s.charCodeAt(i)), (h = Math.imul(h, 16777619));
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  return ((h >>> 0) % 100000) / 100000;
}

type Body = { id: string; x: number; y: number; tx: number; ty: number; pull: number };
function relax(bodies: Body[], minD: number, iters: number, b: { x0: number; y0: number; x1: number; y1: number }, springs?: { pairs: [number, number][]; k: number; rest: number }) {
  for (let it = 0; it < iters; it++) {
    if (springs && springs.k > 0) {
      for (const [i, j] of springs.pairs) {
        const a = bodies[i]!, c = bodies[j]!;
        const dx = c.x - a.x, dy = c.y - a.y;
        const d = Math.hypot(dx, dy) || 0.001;
        if (d <= springs.rest) continue;
        const f = ((d - springs.rest) * springs.k * 0.5) / d;
        a.x += dx * f; a.y += dy * f; c.x -= dx * f; c.y -= dy * f;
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
      p.x = clamp(p.x, b.x0, b.x1);
      p.y = clamp(p.y, b.y0, b.y1);
    }
  }
}

export type WholeLayout = {
  variant: Variant;
  w: number;
  h: number;
  pos: Map<string, Pt>;
  dot: number;
  minD: number;
  anchors: Map<string, Pt>;
  /** B: the flower. */
  cx?: number;
  cy?: number;
  R?: number;
  /** C: lanes, and where each concept sits in each lane it belongs to. */
  lanes?: { outcome: string; y: number; h: number; x0: number; labelAbove: boolean }[];
  place?: Map<string, Pt>;
};

const twinIds = (id: string) => STACK_PAIRS.some(([, b]) => b === id);

/** Stacks are laid out as one body; the twin is parked just beside it. */
function withStacks(bodies: Body[], pos: Map<string, Pt>, dot: number) {
  const twins = new Set(STACK_PAIRS.map(([, b]) => b));
  const live = bodies.filter((b) => !twins.has(b.id));
  return {
    live,
    finish() {
      for (const p of live) pos.set(p.id, { x: p.x, y: p.y });
      for (const [a, b] of STACK_PAIRS) {
        const pa = pos.get(a)!;
        pos.set(b, { x: pa.x + dot * 1.5, y: pa.y + dot * 0.2 });
      }
    },
  };
}

export type ForceOpts = { spacing: number; pull: number };
export function layoutWhole(variant: Variant, w: number, h: number, force: ForceOpts = { spacing: 1, pull: 0 }): WholeLayout {
  w = Math.max(280, Math.round(w / 20) * 20);
  h = Math.max(240, Math.round(h / 20) * 20);
  if (variant === "C") return layoutLanes(w, h);
  return variant === "A" ? layoutWashes(w, h, force) : layoutPetals(w, h);
}

function layoutWashes(w: number, h: number, force: ForceOpts): WholeLayout {
  const stretch = clamp((h / w) * 0.78, 1, 1.55);
  const blobR = Math.min((w - 24) / 4, (h - 24) / (2 * (stretch + 1)));
  const baseD = clamp(Math.sqrt((Math.PI * blobR * blobR * 0.6) / 55), 5.5, 26);
  const dot = clamp(baseD * 0.3, 2.4, 7);
  const minD = baseD * force.spacing;
  const ring = blobR * 1.02;
  const cx = w / 2;
  const cy = h / 2;
  const anchors = new Map<string, Pt>();
  OUTCOMES.forEach((o, i) => {
    const th = -Math.PI / 2 + (i * 2 * Math.PI) / OUTCOMES.length;
    anchors.set(o.id, { x: cx + ring * Math.cos(th), y: cy + ring * stretch * Math.sin(th) });
  });
  const bodies: Body[] = [];
  const idx: Record<string, number> = {};
  for (const c of CONCEPTS) {
    let tx: number, ty: number, pull: number;
    if (c.outcomes.length > 1) {
      const pts = c.outcomes.map((o) => anchors.get(o)!);
      tx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
      ty = pts.reduce((s, p) => s + p.y, 0) / pts.length;
      pull = 1.6;
    } else {
      const o = c.outcomes[0]!;
      const n = membersOf(o).filter((m) => m.outcomes.length === 1).length;
      const k = (idx[o] = (idx[o] ?? 0) + 1);
      const rr = blobR * 0.8 * Math.sqrt(k / n) * Math.sqrt(force.spacing);
      const a = anchors.get(o)!;
      tx = a.x + rr * Math.cos(k * 2.399);
      ty = a.y + rr * Math.sin(k * 2.399) * Math.sqrt(stretch);
      pull = 0.7;
    }
    const jx = (hash01(c.id) - 0.5) * minD;
    const jy = (hash01(c.id + "y") - 0.5) * minD;
    bodies.push({ id: c.id, x: tx + jx, y: ty + jy, tx, ty, pull });
  }
  const pos = new Map<string, Pt>();
  const s = withStacks(bodies, pos, dot);
  const at = new Map(s.live.map((b, i) => [b.id, i]));
  const canon = (id: string) => (twinIds(id) ? STACK_PAIRS.find(([, b]) => b === id)![0] : id);
  const pairs: [number, number][] = [];
  for (const e of EDGES) {
    const i = at.get(canon(e.from)), j = at.get(canon(e.to));
    if (i != null && j != null && i !== j) pairs.push([i, j]);
  }
  relax(s.live, minD, 70, { x0: 14, y0: 14, x1: w - 14, y1: h - 14 }, { pairs, k: force.pull * 0.08, rest: minD * 1.6 });
  s.finish();
  return { variant: "A", w, h, pos, dot, minD, anchors };
}

function layoutPetals(w: number, h: number): WholeLayout {
  const R = Math.min(w, h) / 2 - 22;
  const cx = w / 2;
  const cy = h / 2;
  const minD = clamp(Math.sqrt((Math.PI * R * R * 0.5) / CONCEPTS.length), 5.5, 22);
  const dot = clamp(minD * 0.3, 2.4, 6.5);
  const theta = new Map(OUTCOMES.map((o, i) => [o.id, -Math.PI / 2 + (i * 2 * Math.PI) / OUTCOMES.length]));
  const anchors = new Map<string, Pt>();
  for (const o of OUTCOMES) anchors.set(o.id, { x: cx + R * 0.55 * Math.cos(theta.get(o.id)!), y: cy + R * 0.55 * Math.sin(theta.get(o.id)!) });
  const bodies: Body[] = CONCEPTS.map((c) => {
    const n = c.outcomes.length;
    let ang: number;
    if (n === 1) ang = theta.get(c.outcomes[0]!)! + (hash01(c.id) - 0.5) * 0.7;
    else {
      const sx = c.outcomes.reduce((s, o) => s + Math.cos(theta.get(o)!), 0);
      const sy = c.outcomes.reduce((s, o) => s + Math.sin(theta.get(o)!), 0);
      ang = Math.atan2(sy, sx);
    }
    const rad = n === 1 ? R * (0.62 + 0.36 * Math.sqrt(hash01(c.id + "r"))) : n === 2 ? R * (0.34 + 0.1 * hash01(c.id + "r")) : R * 0.1 * hash01(c.id + "r");
    const tx = cx + rad * Math.cos(ang);
    const ty = cy + rad * Math.sin(ang);
    return { id: c.id, x: tx, y: ty, tx, ty, pull: n === 1 ? 0.5 : 1.8 };
  });
  const pos = new Map<string, Pt>();
  const s = withStacks(bodies, pos, dot);
  relax(s.live, minD, 70, { x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R });
  s.finish();
  return { variant: "B", w, h, pos, dot, minD, anchors, cx, cy, R };
}

function layoutLanes(w: number, h: number): WholeLayout {
  const compact = w < 520;
  const dot = compact ? 4.2 : 6;
  const step = dot * 2 + 4;
  const x0 = compact ? 12 : 168;
  const laneW = w - x0 - 12;
  const cols = Math.max(4, Math.floor(laneW / step));
  const pos = new Map<string, Pt>();
  const place = new Map<string, Pt>();
  const lanes: NonNullable<WholeLayout["lanes"]> = [];
  let y = 8;
  const laneIndex = new Map(OUTCOMES.map((o, i) => [o.id, i]));
  for (const o of OUTCOMES) {
    const mem = membersOf(o.id);
    const sharedKey = (c: Concept) => c.outcomes.map((x) => laneIndex.get(x)!).sort().join("");
    const shared = mem.filter((c) => c.outcomes.length > 1).sort((a, b) => sharedKey(a).localeCompare(sharedKey(b)) || a.label.localeCompare(b.label));
    const ordered = [...shared, ...mem.filter((c) => c.outcomes.length === 1)];
    const rows = Math.ceil(ordered.length / cols);
    const head = compact ? 26 : 0;
    const lh = head + rows * step + 14;
    ordered.forEach((c, i) => {
      const p = { x: x0 + (i % cols) * step + step / 2, y: y + head + 8 + Math.floor(i / cols) * step + step / 2 };
      place.set(`${o.id}:${c.id}`, p);
      if (!pos.has(c.id)) pos.set(c.id, p);
    });
    lanes.push({ outcome: o.id, y, h: lh, x0, labelAbove: compact });
    y += lh + 8;
  }
  const anchors = new Map(lanes.map((l) => [l.outcome, { x: x0, y: l.y + l.h / 2 }]));
  return { variant: "C", w, h: y, pos, dot, minD: step, anchors, lanes, place };
}

/* ---------- Workspace region ---------- */

export type WorkspaceLayout = {
  w: number;
  h: number;
  cx: number;
  cy: number;
  R: number;
  dot: number;
  pos: Map<string, Pt>;
  ghosts: { id: string; outcome: string; at: Pt; linkedTo: string }[];
  twins: Map<string, Pt>;
};

export function layoutWorkspace(outcome: string, w: number, h: number): WorkspaceLayout {
  w = Math.max(280, Math.round(w / 20) * 20);
  h = Math.max(240, Math.round(h / 20) * 20);
  const cx = w / 2;
  const cy = h / 2;
  const R = (Math.min(w, h) / 2) * 0.64;
  const mem = membersOf(outcome);
  const memIds = new Set(mem.map((m) => m.id));
  const minD = clamp(Math.sqrt((Math.PI * R * R * 0.5) / mem.length), 8, 30);
  const dot = clamp(minD * 0.3, 3, 8);
  const bodies: Body[] = mem.map((c) => {
    const role = c.role[outcome]!;
    const u = hash01(c.id);
    const v = hash01(c.id + "v");
    const side = role === "prerequisite" ? Math.PI : role === "next-level" ? 0 : u * Math.PI * 2;
    const spread = role === "prerequisite" || role === "next-level" ? (v - 0.5) * 2.4 : 0;
    const rad = role === "core" ? R * (0.18 + 0.4 * u) : role === "supporting" ? R * (0.38 + 0.4 * v) : R * (0.55 + 0.4 * u);
    const tx = cx + rad * Math.cos(side + spread);
    const ty = cy + rad * Math.sin(side + spread) * 0.9;
    return { id: c.id, x: tx + (u - 0.5) * minD, y: ty + (v - 0.5) * minD, tx, ty, pull: 0.6 };
  });
  relax(bodies, minD, 70, { x0: cx - R * 1.05, y0: cy - R, x1: cx + R * 1.05, y1: cy + R });
  // keep clear of the goal at the heart
  for (const b of bodies) {
    const dx = b.x - cx;
    const dy = b.y - cy;
    const d = Math.hypot(dx, dy) || 1;
    const min = dot * 3.6 + minD * 0.6;
    if (d < min) (b.x = cx + (dx / d) * min), (b.y = cy + (dy / d) * min);
  }
  const pos = new Map(bodies.map((b) => [b.id, { x: b.x, y: b.y }]));
  const twins = new Map<string, Pt>();
  for (const c of mem) if (c.stackWith && !memIds.has(c.stackWith)) twins.set(c.stackWith, { x: pos.get(c.id)!.x + dot * 1.5, y: pos.get(c.id)!.y + dot * 0.2 });

  // Neighbours from other outcomes: whoever links to something in this region.
  const score = new Map<string, { n: number; link: string }>();
  for (const e of EDGES) {
    const a = memIds.has(e.from);
    const b = memIds.has(e.to);
    if (a === b) continue;
    const far = a ? e.to : e.from;
    if (twins.has(far)) continue;
    const s = score.get(far) ?? { n: 0, link: a ? e.from : e.to };
    s.n++;
    score.set(far, s);
  }
  const byOutcome = new Map<string, string[]>();
  [...score.entries()]
    .sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0]))
    .forEach(([id]) => {
      const o = CONCEPT_BY_ID.get(id)!.outcomes[0]!;
      byOutcome.set(o, [...(byOutcome.get(o) ?? []), id]);
    });
  const picked: string[] = [];
  for (let round = 0; picked.length < 14 && round < 8; round++) for (const ids of byOutcome.values()) if (ids[round] && picked.length < 14) picked.push(ids[round]!);
  const gb: Body[] = picked.map((id) => {
    const link = pos.get(score.get(id)!.link)!;
    const dx = link.x - cx;
    const dy = link.y - cy;
    const d = Math.hypot(dx, dy) || 1;
    const rr = R * 1.2 + hash01(id) * R * 0.18;
    const tx = cx + (dx / d) * rr;
    const ty = cy + (dy / d) * rr * 0.9;
    return { id, x: tx, y: ty, tx, ty, pull: 1 };
  });
  relax(gb, minD * 1.1, 60, { x0: 16, y0: 16, x1: w - 16, y1: h - 16 });
  const ghosts = gb.map((b) => ({ id: b.id, outcome: CONCEPT_BY_ID.get(b.id)!.outcomes[0]!, at: { x: b.x, y: b.y }, linkedTo: score.get(b.id)!.link }));
  return { w, h, cx, cy, R, dot, pos, ghosts, twins };
}
