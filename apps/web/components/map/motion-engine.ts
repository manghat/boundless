/**
 * The map's heartbeat.
 *
 * Positions are animated imperatively (one requestAnimationFrame loop writing
 * SVG attributes directly) so a 30-node map never triggers React renders per
 * frame. Each node chases its layout target with a lightly under-damped
 * spring — new nodes glide out from their neighbour, a re-laid map settles
 * rather than snaps — and, on top of that, drifts a few pixels along slow,
 * per-node sine paths. That drift is the "breathing". Edges are recomputed
 * from live positions every frame so they stay glued to their nodes.
 */
import { ARROW_TYPES, edgeGeometry, hash01, round1, type Pt } from "./geometry";
import type { Layout } from "./layout";
import type { RelationshipType } from "@/lib/learning/schemas";

export type EdgeRef = {
  key: string;
  from: string;
  to: string;
  type: RelationshipType;
};

type Body = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  r: number;
  // drift
  phaseX: number;
  phaseY: number;
  freqX: number;
  freqY: number;
  amp: number;
};

export type EdgeEls = {
  path: SVGPathElement | null;
  spark: SVGPathElement | null;
  label: SVGGElement | null;
};

const STIFFNESS = 96;
const DAMPING = 13.5;

export class MapMotion {
  private bodies = new Map<string, Body>();
  private nodeEls = new Map<string, SVGGElement>();
  private edgeEls = new Map<string, EdgeEls>();
  private edges: EdgeRef[] = [];
  private bows = new Map<string, number>();
  private raf = 0;
  private last = 0;
  private time = 0;
  private running = false;
  private visible = true;
  reduced = false;
  /** Drift (breathing) enabled — full variant only. */
  breathe = true;

  registerNode = (id: string, el: SVGGElement | null) => {
    if (el) {
      this.nodeEls.set(id, el);
      const b = this.bodies.get(id);
      if (b) this.writeNode(id, b);
    } else this.nodeEls.delete(id);
  };

  registerEdge = (key: string, els: EdgeEls | null) => {
    if (els) {
      this.edgeEls.set(key, els);
      const e = this.edges.find((x) => x.key === key);
      if (e) this.writeEdge(e);
    } else this.edgeEls.delete(key);
  };

  /** Current (live) position of a node, for anchoring cards and keyboard navigation. */
  position(id: string): Pt | null {
    const b = this.bodies.get(id);
    return b ? { x: b.x, y: b.y } : null;
  }

  /**
   * Point the map at a new layout. `snap` jumps without travelling (first
   * paint, resize, reduced motion).
   */
  setLayout(layout: Layout, edges: EdgeRef[], snap: boolean) {
    this.edges = edges;
    const seen = new Set<string>();
    for (const n of layout.nodes.values()) {
      seen.add(n.id);
      let b = this.bodies.get(n.id);
      if (!b) {
        // new nodes bud from a neighbour that already exists
        let start: Pt = { x: n.x, y: n.y };
        if (!snap) {
          for (const e of edges) {
            const other = e.from === n.id ? e.to : e.to === n.id ? e.from : null;
            const ob = other ? this.bodies.get(other) : undefined;
            if (ob) {
              start = { x: ob.x, y: ob.y };
              break;
            }
          }
        }
        b = {
          x: start.x,
          y: start.y,
          vx: 0,
          vy: 0,
          tx: n.x,
          ty: n.y,
          r: n.r,
          phaseX: hash01(n.id + "px") * Math.PI * 2,
          phaseY: hash01(n.id + "py") * Math.PI * 2,
          freqX: 0.32 + hash01(n.id + "fx") * 0.3,
          freqY: 0.28 + hash01(n.id + "fy") * 0.3,
          amp: n.role === "goal" ? 1.6 : 2.6 + hash01(n.id + "amp") * 1.6,
        };
        this.bodies.set(n.id, b);
      }
      b.tx = n.x;
      b.ty = n.y;
      b.r = n.r;
      if (snap) {
        b.x = n.x;
        b.y = n.y;
        b.vx = b.vy = 0;
      }
    }
    for (const id of [...this.bodies.keys()]) if (!seen.has(id)) this.bodies.delete(id);
    for (const e of edges) if (!this.bows.has(e.key)) this.bows.set(e.key, (hash01(e.key) - 0.5) * 0.26 + (hash01(e.key + "s") < 0.5 ? -0.06 : 0.06));
    this.writeAll();
    this.start();
  }

  setVisible(v: boolean) {
    this.visible = v;
    if (v) this.start();
  }

  start() {
    if (this.running || !this.visible || typeof window === "undefined") return;
    this.running = true;
    this.last = 0;
    this.raf = requestAnimationFrame(this.frame);
  }

  destroy() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  private frame = (now: number) => {
    if (!this.running) return;
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0.016;
    this.last = now;
    this.time += dt;

    let moving = false;
    for (const b of this.bodies.values()) {
      if (this.reduced) {
        b.x = b.tx;
        b.y = b.ty;
        b.vx = b.vy = 0;
        continue;
      }
      // sub-step for stability
      const steps = 2;
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        b.vx += ((b.tx - b.x) * STIFFNESS - b.vx * DAMPING) * h;
        b.vy += ((b.ty - b.y) * STIFFNESS - b.vy * DAMPING) * h;
        b.x += b.vx * h;
        b.y += b.vy * h;
      }
      if (Math.abs(b.tx - b.x) > 0.04 || Math.abs(b.ty - b.y) > 0.04 || Math.abs(b.vx) > 0.05 || Math.abs(b.vy) > 0.05) moving = true;
    }
    this.writeAll();

    // With nothing to breathe or travel, rest until something changes.
    if (!moving && (this.reduced || !this.breathe)) {
      this.running = false;
      return;
    }
    this.raf = requestAnimationFrame(this.frame);
  };

  private drawn(b: Body): Pt {
    if (this.reduced || !this.breathe) return { x: b.x, y: b.y };
    const t = this.time;
    return {
      x: b.x + Math.sin(t * b.freqX + b.phaseX) * b.amp,
      y: b.y + Math.cos(t * b.freqY + b.phaseY) * b.amp * 0.85,
    };
  }

  private writeNode(id: string, b: Body) {
    const el = this.nodeEls.get(id);
    if (!el) return;
    const p = this.drawn(b);
    el.setAttribute("transform", `translate(${round1(p.x)} ${round1(p.y)})`);
  }

  private writeAll() {
    for (const [id, b] of this.bodies) this.writeNode(id, b);
    for (const e of this.edges) this.writeEdge(e);
  }

  private writeEdge(e: EdgeRef) {
    const els = this.edgeEls.get(e.key);
    if (!els) return;
    const a = this.bodies.get(e.from);
    const b = this.bodies.get(e.to);
    if (!a || !b) return;
    const g = edgeGeometry(this.drawn(a), this.drawn(b), a.r, b.r, this.bows.get(e.key) ?? 0.1, ARROW_TYPES.has(e.type));
    els.path?.setAttribute("d", g.d);
    els.spark?.setAttribute("d", g.d);
    els.label?.setAttribute("transform", `translate(${round1(g.mid.x)} ${round1(g.mid.y)})`);
  }
}
