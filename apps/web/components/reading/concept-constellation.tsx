"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationLinkDatum, type SimulationNodeDatum } from "d3-force";
import type { RelationshipType } from "@/lib/learning/schemas";
import { cn } from "@/lib/cn";

type Role = "core" | "supporting" | "assumed";
export type PartialConcept = { id?: string; label?: string; description?: string; role?: Role } | undefined;
export type PartialRelation = { from?: string; to?: string; type?: RelationshipType } | undefined;

type Pt = { x: number; y: number };
type SimNode = SimulationNodeDatum & { id: string };

const ROLE_WORD: Record<Role, string> = { core: "Core idea", supporting: "Supporting idea", assumed: "Assumed, not taught" };

/** A stable, organic layout: seeded on a spiral, relaxed with d3-force, never random. */
function layout(ids: string[], links: { source: string; target: string }[], w: number, h: number): Record<string, Pt> {
  const cx = w / 2;
  const cy = h / 2;
  const nodes: SimNode[] = ids.map((id, i) => {
    const a = i * 2.399963; // golden angle
    const r = Math.sqrt(i + 0.5) * Math.min(w, h) * 0.12;
    return { id, x: cx + Math.cos(a) * r * 1.5, y: cy + Math.sin(a) * r };
  });
  const sim = forceSimulation(nodes)
    .force("link", forceLink<SimNode, SimulationLinkDatum<SimNode>>(links).id((d) => d.id).distance(Math.min(120, w * 0.2)).strength(0.35))
    .force("charge", forceManyBody().strength(-90))
    .force("collide", forceCollide(w < 520 ? 34 : 44).iterations(2))
    .force("x", forceX(cx).strength(0.07))
    .force("y", forceY(cy).strength(0.15))
    .stop();
  sim.tick(240);
  // Fill the canvas: stretch the relaxed cluster toward the edges (capped, so a
  // handful of nodes doesn't get flung apart), then centre it.
  const padX = w < 520 ? 44 : 72;
  const padTop = 30;
  const padBottom = 44;
  const xs = nodes.map((n) => n.x ?? cx);
  const ys = nodes.map((n) => n.y ?? cy);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(maxX - minX, 1);
  const spanY = Math.max(maxY - minY, 1);
  const sx = Math.min((w - padX * 2) / spanX, 2.6);
  const sy = Math.min((h - padTop - padBottom) / spanY, 2.2);
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;
  const out: Record<string, Pt> = {};
  for (const n of nodes) {
    out[n.id] = {
      x: Math.min(w - padX, Math.max(padX, cx + ((n.x ?? cx) - midX) * sx)),
      y: Math.min(h - padBottom, Math.max(padTop, (padTop + h - padBottom) / 2 + ((n.y ?? cy) - midY) * sy)),
    };
  }
  return out;
}

/** Glide displayed positions toward their targets so growth feels organic, not jumpy. */
function useGlide(targets: Record<string, Pt>) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState<Record<string, Pt>>(targets);
  const shownRef = useRef(shown);

  useEffect(() => {
    if (reduce) {
      shownRef.current = targets;
      setShown(targets);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const k = 1 - Math.exp(-dt * 7);
      const next: Record<string, Pt> = {};
      let moving = false;
      for (const [id, t] of Object.entries(targets)) {
        const cur = shownRef.current[id] ?? t; // new nodes appear where they belong
        const dx = t.x - cur.x;
        const dy = t.y - cur.y;
        if (Math.abs(dx) < 0.3 && Math.abs(dy) < 0.3) next[id] = t;
        else {
          moving = true;
          next[id] = { x: cur.x + dx * k, y: cur.y + dy * k };
        }
      }
      shownRef.current = next;
      setShown(next);
      if (moving) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [targets, reduce]);

  // Until the first frame lands, fall back to targets for any node we haven't seen.
  return useMemo(() => {
    const out: Record<string, Pt> = {};
    for (const id of Object.keys(targets)) out[id] = shown[id] ?? targets[id]!;
    return out;
  }, [shown, targets]);
}

const GHOSTS: [number, number][] = [[0.5, 0.45], [0.28, 0.3], [0.72, 0.28], [0.2, 0.68], [0.8, 0.66], [0.5, 0.8]];

export function ConceptConstellation({
  concepts,
  relations,
  streaming,
}: {
  concepts: ReadonlyArray<PartialConcept>;
  relations: ReadonlyArray<PartialRelation>;
  streaming: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [hover, setHover] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setWidth(Math.max(280, Math.round(el.clientWidth)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const nodes = useMemo(() => {
    const seen = new Set<string>();
    const out: { id: string; label: string; description?: string; role?: Role }[] = [];
    for (const c of concepts) {
      if (!c?.id || !c.label || seen.has(c.id)) continue;
      seen.add(c.id);
      out.push({ id: c.id, label: c.label, description: c.description, role: c.role });
    }
    return out;
  }, [concepts]);

  const edges = useMemo(() => {
    const ids = new Set(nodes.map((n) => n.id));
    const seen = new Set<string>();
    const out: { from: string; to: string; type: RelationshipType }[] = [];
    for (const r of relations) {
      if (!r?.from || !r.to || !r.type || r.from === r.to || !ids.has(r.from) || !ids.has(r.to)) continue;
      const key = `${r.from}>${r.to}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ from: r.from, to: r.to, type: r.type });
    }
    return out;
  }, [relations, nodes]);

  const height = Math.min(400, Math.max(280, Math.round(width * 0.52)));
  const idsKey = nodes.map((n) => n.id).join("|");
  const edgesKey = edges.map((e) => `${e.from}>${e.to}`).join("|");
  // Keyed on content, not identity — streaming re-renders must not re-run the simulation.
  const targets = useMemo(
    () => layout(nodes.map((n) => n.id), edges.map((e) => ({ source: e.from, target: e.to })), width, height),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [idsKey, edgesKey, width, height],
  );
  const pos = useGlide(targets);

  const activeId = hover ?? pinned;
  const active = nodes.find((n) => n.id === activeId) ?? null;
  const related = useMemo(() => {
    if (!activeId) return null;
    const s = new Set([activeId]);
    for (const e of edges) {
      if (e.from === activeId) s.add(e.to);
      if (e.to === activeId) s.add(e.from);
    }
    return s;
  }, [activeId, edges]);

  const radius = (role?: Role) => (role === "core" ? 9 : role === "supporting" ? 6.5 : role === "assumed" ? 6 : 5);

  return (
    <div>
      <style>{`
        @keyframes c-bloom { from { opacity: 0; transform: scale(0.15); } 60% { transform: scale(1.18); } to { opacity: 1; transform: scale(1); } }
        @keyframes c-ring { from { opacity: 0.55; transform: scale(0.6); } to { opacity: 0; transform: scale(2.6); } }
        @keyframes c-fade { from { opacity: 0; } to { opacity: 1; } }
        .c-node { transform-box: fill-box; transform-origin: center; }
      `}</style>
      <div ref={wrapRef} className="relative w-full">
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="group" aria-label="Concepts in this video" className="block overflow-visible">
          <defs>
            <marker id="c-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M1 1 L9 5 L1 9 Z" fill="var(--color-ink-faint)" />
            </marker>
          </defs>

          {nodes.length === 0 &&
            GHOSTS.map(([fx, fy], i) => (
              <circle
                key={i}
                cx={fx * width}
                cy={fy * height}
                r={i === 0 ? 8 : 5}
                className="c-node animate-breathe fill-none stroke-ink-faint"
                strokeWidth="1.25"
                strokeDasharray="2.5 3"
                style={{ animationDelay: `${i * 0.45}s` }}
              />
            ))}

          {edges.map((e) => {
            const a = pos[e.from];
            const b = pos[e.to];
            if (!a || !b) return null;
            const dim = related ? !(related.has(e.from) && related.has(e.to) && (e.from === activeId || e.to === activeId)) : false;
            // Mid-stream an edge type can be half-written ("prereq…"): wait for it.
            const style = Object.hasOwn(EDGE_STYLE, e.type) ? EDGE_STYLE[e.type] : undefined;
            if (!style) return null;
            let { x: x2, y: y2 } = b;
            if (e.type === "prerequisite") {
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const len = Math.hypot(dx, dy) || 1;
              const back = radius(nodes.find((n) => n.id === e.to)?.role) + 5;
              x2 = b.x - (dx / len) * back;
              y2 = b.y - (dy / len) * back;
            }
            return (
              <line
                key={`${e.from}>${e.to}`}
                x1={a.x}
                y1={a.y}
                x2={x2}
                y2={y2}
                stroke={style.stroke}
                strokeWidth={style.width}
                strokeDasharray={style.dash}
                strokeLinecap="round"
                markerEnd={e.type === "prerequisite" ? "url(#c-arrow)" : undefined}
                style={{ opacity: dim ? 0.12 : style.opacity, transition: "opacity 0.25s", animation: "c-fade 0.8s ease-out both" }}
              />
            );
          })}

          {nodes.map((n, i) => {
            const p = pos[n.id];
            if (!p) return null;
            const r = radius(n.role);
            const isActive = activeId === n.id;
            const dim = related ? !related.has(n.id) : false;
            return (
              <g
                key={n.id}
                transform={`translate(${p.x} ${p.y})`}
                tabIndex={0}
                role="button"
                aria-pressed={pinned === n.id}
                aria-label={`${n.label}${n.role && Object.hasOwn(ROLE_WORD, n.role) ? `, ${ROLE_WORD[n.role]}` : ""}`}
                className="cursor-pointer outline-none"
                onMouseEnter={() => setHover(n.id)}
                onMouseLeave={() => setHover((h) => (h === n.id ? null : h))}
                onFocus={() => setHover(n.id)}
                onBlur={() => setHover((h) => (h === n.id ? null : h))}
                onClick={() => setPinned((cur) => (cur === n.id ? null : n.id))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setPinned((cur) => (cur === n.id ? null : n.id));
                  } else if (e.key === "Escape") {
                    setPinned(null);
                    setHover(null);
                  }
                }}
                style={{ opacity: dim ? 0.35 : 1, transition: "opacity 0.25s" }}
              >
                <circle r={28} fill="transparent" />
                <g className="c-node" style={{ animation: `c-bloom 0.7s ${(i % 6) * 0.06}s var(--ease-spring) both` }}>
                  {n.role === "core" && (
                    <circle
                      r={r + 4}
                      className="c-node fill-none stroke-living"
                      strokeWidth="1.5"
                      style={{ animation: `c-ring 1.4s ${(i % 6) * 0.06 + 0.35}s var(--ease-out-soft) both` }}
                    />
                  )}
                  {isActive && <circle r={r + 6} className="fill-none stroke-ink" strokeWidth="1.25" strokeOpacity="0.5" />}
                  <circle
                    r={r}
                    className={cn(
                      "transition-[r,fill] duration-300",
                      n.role === "core" && "fill-living stroke-living",
                      n.role === "supporting" && "fill-living-wash stroke-living",
                      n.role === "assumed" && "fill-paper-raised stroke-clay",
                      !n.role && "fill-paper-sunk stroke-ink-faint",
                    )}
                    strokeWidth="1.5"
                    strokeDasharray={n.role === "assumed" || !n.role ? "2.5 2.5" : undefined}
                  />
                </g>
                <text
                  y={r + 16}
                  textAnchor="middle"
                  fontSize={width < 520 ? 11 : 12}
                  className={cn("select-none", n.role === "core" ? "fill-ink font-medium" : "fill-ink-soft")}
                  stroke="var(--color-paper-sunk)"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                  paintOrder="stroke"
                  style={{ animation: `c-fade 0.6s ${(i % 6) * 0.06 + 0.2}s ease-out both` }}
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-2 min-h-[3.5rem]" aria-live="polite">
        {active ? (
          <div className="max-w-xl">
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="display text-[1rem] font-medium">{active.label}</span>
              {active.role && Object.hasOwn(ROLE_WORD, active.role) && <span className="eyebrow">{ROLE_WORD[active.role]}</span>}
            </p>
            {active.description && <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-ink-soft">{active.description}</p>}
          </div>
        ) : (
          <p className="max-w-md text-[0.8125rem] text-ink-faint">
            {nodes.length === 0
              ? "Looking for the ideas it leans on…"
              : streaming
                ? "Concepts appear as Broadly notices them. Tap one to see how it understood it."
                : "Hover, tap, or tab to a concept to see how Broadly understood it."}
          </p>
        )}
      </div>

      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.6875rem] text-ink-soft" aria-label="How to read the constellation">
        <Legend glyph={<circle cx="7" cy="7" r="5" className="fill-living stroke-living" strokeWidth="1.5" />}>Core idea</Legend>
        <Legend glyph={<circle cx="7" cy="7" r="4.5" className="fill-living-wash stroke-living" strokeWidth="1.5" />}>Supporting</Legend>
        <Legend glyph={<circle cx="7" cy="7" r="4.5" className="fill-paper-raised stroke-clay" strokeWidth="1.5" strokeDasharray="2.5 2.5" />}>
          Assumed — relies on it, doesn’t teach it
        </Legend>
        <Legend wide glyph={<><line x1="1" y1="7" x2="19" y2="7" stroke="var(--color-ink-faint)" strokeWidth="1.25" /><path d="M13 3.5 L19 7 L13 10.5 Z" fill="var(--color-ink-faint)" /></>}>
          Needs to come first
        </Legend>
      </ul>
    </div>
  );
}

const EDGE_STYLE: Record<RelationshipType, { stroke: string; width: number; dash?: string; opacity: number }> = {
  prerequisite: { stroke: "var(--color-ink-faint)", width: 1.25, opacity: 0.75 },
  "part-of": { stroke: "var(--color-ink-faint)", width: 1, opacity: 0.5 },
  supports: { stroke: "var(--color-ink-faint)", width: 1.25, dash: "1 4", opacity: 0.7 },
  "adjacent-to": { stroke: "var(--color-ink-faint)", width: 1, dash: "5 4", opacity: 0.35 },
  "next-level": { stroke: "var(--color-dusk)", width: 1.25, dash: "6 4", opacity: 0.6 },
};

function Legend({ glyph, children, wide }: { glyph: React.ReactNode; children: React.ReactNode; wide?: boolean }) {
  return (
    <li className="inline-flex items-center gap-2">
      <svg width={wide ? 20 : 14} height="14" viewBox={wide ? "0 0 20 14" : "0 0 14 14"} aria-hidden>
        {glyph}
      </svg>
      {children}
    </li>
  );
}
