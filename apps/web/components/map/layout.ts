/**
 * Deterministic organic layout for the Living Map.
 *
 * d3-force does the relaxing, but nothing about it is left to chance: input is
 * put in canonical (id) order, initial positions are seeded from node ids, and
 * the simulation is stepped synchronously a fixed number of times. Without
 * `previous`, the result depends on the map and the frame size alone, so the
 * same input is the same picture, on server and client, on every load.
 * `previous` is only for a map growing on screen: seeded from the picture
 * already shown, existing nodes barely move as new ones arrive.
 *
 * Frame sizes are snapped to a coarse grid (layoutFrame) and the result is
 * stretched to the real size (fitLayout), so a container that grows or shrinks
 * a little rescales the picture instead of reshuffling it.
 *
 * Meaning shapes the space. The goal sits at the heart. Prerequisites gather
 * "before" it (lower-left on wide screens, bottom on phones), next-level nodes
 * sit "beyond" (upper-right / top). Core and supporting concepts wrap around
 * the goal on elliptical rings that stretch across that axis.
 */
import { forceLink, forceManyBody, forceSimulation, type SimulationLinkDatum, type SimulationNodeDatum } from "d3-force";
import type { MapNodeRole, RelationshipType } from "@/lib/learning/schemas";
import { hash01, wrapLabel, type Pt } from "./geometry";

export type LayoutNodeInput = { id: string; role: MapNodeRole; label: string };
export type LayoutEdgeInput = { from: string; to: string; type: RelationshipType };

export type LayoutNode = Pt & {
  id: string;
  role: MapNodeRole;
  r: number;
  lines: string[];
  fontSize: number;
  lineHeight: number;
  labelW: number;
  labelH: number;
};

export type Layout = {
  width: number;
  height: number;
  compact: boolean;
  nodes: Map<string, LayoutNode>;
  /** Unit vector pointing from "before" to "beyond". */
  dir: Pt;
  /** Half-length of the before→beyond axis in px. */
  reach: number;
  center: Pt;
  /** Node positions as fractions of width/height, to seed a growing map's next layout. */
  normalized: Record<string, Pt>;
};

const RADIUS: Record<MapNodeRole, number> = { goal: 30, core: 20, prerequisite: 17, supporting: 15, "next-level": 17 };
const RADIUS_COMPACT: Record<MapNodeRole, number> = { goal: 11, core: 7, prerequisite: 5.8, supporting: 5, "next-level": 5.8 };

const LINK_DISTANCE: Record<RelationshipType, number> = {
  prerequisite: 128,
  "part-of": 108,
  supports: 124,
  "adjacent-to": 150,
  "next-level": 140,
};

const TICKS = 340;

/** Canonical simulation order: the heart first, then outward. */
const ROLE_ORDER: Record<MapNodeRole, number> = { goal: 0, core: 1, prerequisite: 2, supporting: 3, "next-level": 4 };

/** Each frame step is this much larger than the last; within a step the layout only stretches. */
const FRAME_RATIO = 1.12;
const FRAME_BASE = 256;

/**
 * The frame a dimension is laid out in: the largest grid step that fits.
 * Stretching a layout up to its real size only ever adds air, so nothing
 * clips or overlaps.
 */
export function layoutFrame(size: number): number {
  if (size <= FRAME_BASE) return Math.floor(size);
  let f = FRAME_BASE;
  while (Math.round(f * FRAME_RATIO) <= size) f *= FRAME_RATIO;
  return Math.round(f);
}

/** How long a quiet map waits before settling, for callers that can't say when growth ends. */
export const SETTLE_QUIET_MS = 1400;
/** The beat between a stream finishing and the map settling. */
export const SETTLE_BEAT_MS = 350;

/**
 * When a map laid out while growing should glide onto its canonical layout:
 * never while the caller says it is still growing, a short beat after it says
 * growth is done, and after a quiet spell when the caller doesn't say.
 * `null` = not yet.
 */
export function settleDelay(growing: boolean | undefined): number | null {
  if (growing === undefined) return SETTLE_QUIET_MS;
  return growing ? null : SETTLE_BEAT_MS;
}

/** Stretch a layout to a (slightly larger) frame without moving anything relative to anything else. */
export function fitLayout(layout: Layout, width: number, height: number): Layout {
  if (layout.width === width && layout.height === height) return layout;
  const sx = width / layout.width;
  const sy = height / layout.height;
  const nodes = new Map<string, LayoutNode>();
  for (const n of layout.nodes.values()) nodes.set(n.id, { ...n, x: n.x * sx, y: n.y * sy });
  const d = { x: layout.dir.x * sx, y: layout.dir.y * sy };
  const dl = Math.hypot(d.x, d.y) || 1;
  return {
    ...layout,
    width,
    height,
    nodes,
    dir: { x: d.x / dl, y: d.y / dl },
    reach: layout.reach * dl,
    center: { x: layout.center.x * sx, y: layout.center.y * sy },
  };
}

export function nodeRadius(role: MapNodeRole, compact: boolean, scale = 1): number {
  return (compact ? RADIUS_COMPACT[role] : RADIUS[role]) * scale;
}

type SimNode = SimulationNodeDatum & {
  id: string;
  role: MapNodeRole;
  x: number;
  y: number;
  r: number;
  hw: number;
  top: number;
  bottom: number;
  lines: string[];
  fontSize: number;
  lineHeight: number;
  labelW: number;
  labelH: number;
  home?: Pt;
};

export function computeLayout(input: {
  nodes: LayoutNodeInput[];
  edges: LayoutEdgeInput[];
  width: number;
  height: number;
  /** Mini maps: no labels reserved, tiny radii. */
  compact?: boolean;
  /** A growing map: the picture already on screen (Layout.normalized) to keep. */
  previous?: Record<string, Pt>;
}): Layout {
  const { width: W, height: H, compact = false, previous } = input;
  // canonical order: d3's forces and the separation pass are order-sensitive
  const inputNodes = [...input.nodes].sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || cmp(a.id, b.id));
  const inputEdges = [...input.edges].sort((a, b) => cmp(a.from, b.from) || cmp(a.to, b.to) || cmp(a.type, b.type));
  const narrow = !compact && W < 520;
  const scale = narrow ? 0.88 : 1;
  const pad = compact ? 10 : narrow ? 14 : 28;
  const C: Pt = { x: W / 2, y: H / 2 };

  // before → beyond axis
  const portrait = H > W * 1.05;
  const rawDir: Pt = portrait ? { x: 0.22, y: -0.975 } : { x: 0.93, y: -0.37 };
  const dl = Math.hypot(rawDir.x, rawDir.y);
  const dir = { x: rawDir.x / dl, y: rawDir.y / dl };
  const perp = { x: -dir.y, y: dir.x };
  const extent = (v: Pt, margin: number) =>
    Math.min((W / 2 - margin) / (Math.abs(v.x) || 1e-6), (H / 2 - margin) / (Math.abs(v.y) || 1e-6));
  const reach = Math.max(20, extent(dir, pad + (compact ? 6 : 52)) * 0.84);
  const spread = Math.max(20, extent(perp, pad + (compact ? 6 : 36)));

  const ids = new Set(inputNodes.map((n) => n.id));
  const goalId = input.nodes.find((n) => n.role === "goal")?.id;

  const labelFont = (role: MapNodeRole) => (role === "goal" ? 15 : narrow ? 11.5 : 12.5);

  const sim: SimNode[] = inputNodes.map((n) => {
    const r = nodeRadius(n.role, compact, scale);
    const fontSize = labelFont(n.role);
    const maxChars = n.role === "goal" ? (narrow ? 14 : 17) : narrow ? 12 : 14;
    const lines = compact ? [] : wrapLabel(n.label, maxChars, n.role === "goal" ? 3 : 3);
    const charW = fontSize * (n.role === "goal" ? 0.54 : 0.56);
    const labelW = lines.reduce((m, l) => Math.max(m, l.length), 0) * charW;
    const lineHeight = fontSize * 1.22;
    const labelH = lines.length * lineHeight;
    const gapBelow = compact ? 0 : 7;
    const air = compact ? 3 : 6;
    return {
      id: n.id,
      role: n.role === "goal" && n.id !== goalId ? "core" : n.role,
      x: C.x,
      y: C.y,
      r,
      hw: Math.max(r, labelW / 2) + air,
      top: r + air,
      bottom: r + (labelH ? gapBelow + labelH : 0) + air,
      lines,
      fontSize,
      lineHeight,
      labelW,
      labelH,
    };
  });
  const byId = new Map(sim.map((s) => [s.id, s]));

  // anchors on the axis
  const beforeAt: Pt = { x: C.x - dir.x * reach * 0.66, y: C.y - dir.y * reach * 0.66 };
  const beyondAt: Pt = { x: C.x + dir.x * reach * 0.66, y: C.y + dir.y * reach * 0.66 };
  const ring = (role: MapNodeRole) => {
    if (role === "supporting") return { a: spread * 0.82, b: reach * 0.4 };
    return { a: spread * 0.52, b: reach * 0.26 };
  };

  // seeded starting positions
  const roleCount = new Map<MapNodeRole, number>();
  sim.forEach((s, i) => {
    const prev = previous?.[s.id];
    if (prev) {
      s.x = prev.x * W;
      s.y = prev.y * H;
      s.home = { x: s.x, y: s.y };
      return;
    }
    const k = roleCount.get(s.role) ?? 0;
    roleCount.set(s.role, k + 1);
    const h1 = hash01(s.id + "·a");
    const h2 = hash01(s.id + "·b");
    if (s.role === "goal") {
      s.x = C.x + (h1 - 0.5) * 6;
      s.y = C.y + (h2 - 0.5) * 6;
    } else if (s.role === "prerequisite") {
      s.x = beforeAt.x + (h1 - 0.5) * 120 * dirSign(perp.x);
      s.y = beforeAt.y + (h2 - 0.5) * 80;
    } else if (s.role === "next-level") {
      s.x = beyondAt.x + (h1 - 0.5) * 90;
      s.y = beyondAt.y + (h2 - 0.5) * 70;
    } else {
      const { a, b } = ring(s.role);
      const ang = h1 * Math.PI * 2 + k * 2.399 + i * 0.01; // golden-angle scatter
      const u = Math.cos(ang) * b;
      const v = Math.sin(ang) * a;
      s.x = C.x + dir.x * u + perp.x * v;
      s.y = C.y + dir.y * u + perp.y * v;
    }
  });

  // new nodes born near an already-placed neighbour keep a growing map organic
  if (previous) {
    for (const s of sim) {
      if (previous[s.id]) continue;
      for (const e of inputEdges) {
        const other = e.from === s.id ? e.to : e.to === s.id ? e.from : null;
        if (other && previous[other]) {
          s.x = previous[other]!.x * W + (hash01(s.id + "·a") - 0.5) * 60;
          s.y = previous[other]!.y * H + (hash01(s.id + "·b") - 0.5) * 60;
          break;
        }
      }
    }
  }

  const links: SimulationLinkDatum<SimNode>[] = inputEdges
    .filter((e) => ids.has(e.from) && ids.has(e.to) && e.from !== e.to)
    .map((e) => ({ source: byId.get(e.from)!, target: byId.get(e.to)!, type: e.type }) as SimulationLinkDatum<SimNode> & { type: RelationshipType });
  const linkType = (l: SimulationLinkDatum<SimNode>) => (l as unknown as { type: RelationshipType }).type;

  const dist = compact ? 0.28 : Math.min(1.1, Math.max(0.62, Math.min(W, H) / 520));
  const linkForce = forceLink<SimNode, SimulationLinkDatum<SimNode>>(links)
    .distance((l) => LINK_DISTANCE[linkType(l)] * dist)
    .strength(0.34);
  const charge = forceManyBody<SimNode>().strength(compact ? -34 : -260 * dist * dist).distanceMax(compact ? 90 : 420);

  const simulation = forceSimulation<SimNode>(sim)
    .force("link", linkForce)
    .force("charge", charge)
    .force("meaning", meaningForce)
    .force("boxes", boxForce)
    .velocityDecay(0.42)
    .stop();

  function meaningForce(alpha: number) {
    for (const s of sim) {
      let tx = s.x;
      let ty = s.y;
      let k = 0;
      if (s.role === "goal") {
        tx = C.x;
        ty = C.y;
        k = 0.22;
      } else if (s.role === "prerequisite") {
        tx = beforeAt.x;
        ty = beforeAt.y;
        k = 0.05;
      } else if (s.role === "next-level") {
        tx = beyondAt.x;
        ty = beyondAt.y;
        k = 0.06;
      } else {
        // pull toward this role's ellipse around the heart
        const { a, b } = ring(s.role);
        const px = s.x - C.x;
        const py = s.y - C.y;
        const u = px * dir.x + py * dir.y;
        const v = px * perp.x + py * perp.y;
        const m = Math.hypot(u / b, v / a) || 1e-6;
        const du = u / m;
        const dv = v / m;
        tx = C.x + dir.x * du + perp.x * dv;
        ty = C.y + dir.y * du + perp.y * dv;
        k = 0.045;
      }
      s.vx = (s.vx ?? 0) + (tx - s.x) * k * alpha;
      s.vy = (s.vy ?? 0) + (ty - s.y) * k * alpha;
      if (s.home) {
        s.vx += (s.home.x - s.x) * 0.035 * alpha;
        s.vy += (s.home.y - s.y) * 0.035 * alpha;
      }
    }
  }

  /**
   * Label-aware rectangular separation (circle + caption below it). Pushes
   * along the shallower overlap — or, when `vertical`, upright for a pair with
   * one node pinned against a side wall, since it can only part that way.
   * Returns whether anything overlapped.
   */
  function separate(strength: number, vertical = false) {
    let any = false;
    for (let i = 0; i < sim.length; i++) {
      const a = sim[i]!;
      for (let j = i + 1; j < sim.length; j++) {
        const b = sim[j]!;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const ox = a.hw + b.hw - Math.abs(dx);
        if (ox <= 0) continue;
        const oy = Math.min(a.y + a.bottom, b.y + b.bottom) - Math.max(a.y - a.top, b.y - b.top);
        if (oy <= 0) continue;
        any = true;
        if (ox < oy && !(vertical && (pinnedX(a) || pinnedX(b)))) {
          const push = (ox / 2) * strength * (dx >= 0 ? 1 : -1) || (hash01(a.id + b.id) < 0.5 ? 1 : -1);
          a.x -= push;
          b.x += push;
        } else {
          const aMid = a.y + (a.bottom - a.top) / 2;
          const bMid = b.y + (b.bottom - b.top) / 2;
          const push = (oy / 2) * strength * (bMid >= aMid ? 1 : -1);
          a.y -= push;
          b.y += push;
        }
      }
    }
    return any;
  }
  /** Settle any captions still touching; whatever is stuck against a wall parts vertically. */
  function resolve(iterations: number) {
    for (let i = 0; i < iterations; i++) {
      separate(1);
      clamp();
    }
    for (let i = 0; i < iterations && separate(1, true); i++) clamp();
    clamp();
  }
  function boxForce() {
    separate(0.7);
  }

  const pinnedX = (s: SimNode) => s.x <= pad + s.hw + 0.5 || s.x >= W - pad - s.hw - 0.5;

  function clamp() {
    for (const s of sim) {
      s.x = Math.min(W - pad - s.hw, Math.max(pad + s.hw, s.x));
      s.y = Math.min(H - pad - s.bottom, Math.max(pad + s.top, s.y));
    }
  }

  if (sim.length > 1) {
    for (let i = 0; i < TICKS; i++) {
      simulation.tick();
      clamp();
    }
    // final guarantee: no overlapping captions
    resolve(60);
  } else if (sim[0]) {
    sim[0].x = C.x;
    sim[0].y = C.y - (sim[0].bottom - sim[0].top) / 2;
  }

  // let the constellation use the room it has: spread uniformly (never shrink).
  // Not while growing: re-spreading on every arrival would move every node.
  if (sim.length > 2 && !previous) {
    const xs = sim.map((s) => s.x);
    const ys = sim.map((s) => s.y);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const hwMax = Math.max(...sim.map((s) => s.hw));
    const spanX = Math.max(1, Math.max(...xs) - Math.min(...xs));
    const spanY = Math.max(1, Math.max(...ys) - Math.min(...ys));
    const availX = W - 2 * (pad + hwMax);
    const availY = H - 2 * pad - Math.max(...sim.map((s) => s.top + s.bottom));
    const f = Math.min(1.7, Math.max(1, Math.min(availX / spanX, availY / spanY)));
    if (f > 1.02) {
      for (const s of sim) {
        s.x = cx + (s.x - cx) * f;
        s.y = cy + (s.y - cy) * f;
      }
      clamp();
      resolve(20);
    }
  }

  // centre the whole constellation in its frame
  if (sim.length) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const s of sim) {
      minX = Math.min(minX, s.x - s.hw);
      maxX = Math.max(maxX, s.x + s.hw);
      minY = Math.min(minY, s.y - s.top);
      maxY = Math.max(maxY, s.y + s.bottom);
    }
    const sx = W / 2 - (minX + maxX) / 2;
    const sy = H / 2 - (minY + maxY) / 2;
    for (const s of sim) {
      s.x += sx;
      s.y += sy;
    }
    clamp();
  }

  const nodes = new Map<string, LayoutNode>();
  const normalized: Record<string, Pt> = {};
  for (const s of sim) {
    nodes.set(s.id, {
      id: s.id,
      role: s.role,
      x: s.x,
      y: s.y,
      r: s.r,
      lines: s.lines,
      fontSize: s.fontSize,
      lineHeight: s.lineHeight,
      labelW: s.labelW,
      labelH: s.labelH,
    });
    normalized[s.id] = { x: s.x / W, y: s.y / H };
  }
  return { width: W, height: H, compact, nodes, dir, reach, center: C, normalized };
}

function cmp(a: string, b: string) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function dirSign(n: number) {
  return n >= 0 ? 1 : -1;
}

export type Box = { x: number; y: number; width: number; height: number };

/**
 * The box the drawing actually needs: every node and its caption, plus
 * padding (and a little slack on caption widths, which are estimated).
 */
export function contentBounds(layout: Layout, pad = 14): Box {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const n of layout.nodes.values()) {
    const hw = Math.max(n.r, (n.labelW * 1.12) / 2);
    x0 = Math.min(x0, n.x - hw);
    x1 = Math.max(x1, n.x + hw);
    y0 = Math.min(y0, n.y - n.r);
    y1 = Math.max(y1, n.y + n.r + (n.labelH ? 7 + n.labelH : 0));
  }
  if (!Number.isFinite(x0)) return { x: 0, y: 0, width: layout.width, height: layout.height };
  return { x: x0 - pad, y: y0 - pad, width: x1 - x0 + pad * 2, height: y1 - y0 + pad * 2 };
}

/**
 * A viewBox that shows all of `content` inside a `boxW`×`boxH` element,
 * centred, in the box's own aspect ratio. It zooms out as far as it must and
 * never zooms in, so a sparse map keeps its natural size.
 */
export function fitViewBox(content: Box, boxW: number, boxH: number): Box {
  const scale = Math.min(boxW / content.width, boxH / content.height, 1);
  const width = boxW / scale;
  const height = boxH / scale;
  return { x: content.x + content.width / 2 - width / 2, y: content.y + content.height / 2 - height / 2, width, height };
}
