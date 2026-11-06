"use client";
/**
 * The Living Map — Broadly's heart.
 *
 * An organic, force-laid concept graph: the goal at the centre, what comes
 * before gathered one side, what lies beyond the other, core ideas wrapped
 * around the heart. Progress fills each node; coverage rings its edge (a
 * dashed dusk ring means no resource covers it yet). It comes to rest and
 * stays still; it only moves to mean something — a node arriving, a state
 * changing, a celebration.
 *
 * Variants
 *   full — interactive hero: hover / focus / tap for detail, arrow keys to travel
 *   mini — a still thumbnail of the same map (see mini-map.tsx)
 *
 * Structure
 *   layout.ts         deterministic d3-force layout (pure, tested)
 *   motion-engine.ts  one rAF loop moving nodes + edges by attribute (no React renders)
 *   node-visual.tsx   a node's concentric rings and fill
 *   map-detail-card   the "tell me about this node" card
 *   map-legend        the key
 */
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { MapEdge, MapNode, ProgressState } from "@/lib/learning/schemas";
import { cn } from "@/lib/cn";
import { cleanMap } from "./map-data";
import { computeLayout, contentBounds, fitLayout, fitViewBox, layoutFrame, settleDelay, type Layout } from "./layout";
import { MapMotion, type EdgeEls } from "./motion-engine";
import { round1 } from "./geometry";
import { NodeVisual } from "./node-visual";
import { MapDefs, arrowId, glowId, zoneId } from "./map-defs";
import { MapDetailCard, connectionsFor } from "./map-detail-card";
import { MapLegend } from "./map-legend";
import { MiniMap } from "./mini-map";
import { EDGE_STYLE, nodeAriaLabel, ROLE_COPY, STATE_COPY } from "./visual-language";
import { placeNeighbours } from "./neighbours";
import { outcomeColor } from "./outcome-color";
import type { RegionNeighbour } from "@/lib/learning/learner-map-read";

export type LivingMapProps = {
  nodes: MapNode[];
  edges: MapEdge[];
  /** Derived progress state per node id (see deriveNodeStates in lib/learning/map.ts). */
  states: Record<string, ProgressState>;
  /** "full" = interactive hero map; "mini" = small, non-interactive tile/thumbnail. */
  variant?: "full" | "mini";
  /** Node ids to softly highlight, e.g. concepts taught in the segment being watched. */
  highlight?: string[];
  /** Node ids that just changed state — play the "growth" animation once. */
  celebrate?: string[];
  /** Node ids that are learning gaps (rendered with the dusk gap treatment). */
  gapNodeIds?: string[];
  /** Demonstrated node ids that held up in a Follow-up Challenge (a small seal, named in the legend). */
  heldUpIds?: string[];
  /** Concepts an open Untangle is teaching right now: the node and its card say "Untangle in progress". */
  inProgressIds?: string[];
  /** Full variant only: held ideas from other outcomes, drawn as soft glows just past the region's edge. */
  neighbours?: RegionNeighbour[];
  selectedId?: string | null;
  onSelect?: (nodeId: string | null) => void;
  className?: string;
  /** Extra content for the bottom of a node's detail card, e.g. the segments that teach it. */
  /** Takes the place of the card's description for a node. */
  detailHead?: (node: MapNode) => React.ReactNode;
  detailExtra?: (node: MapNode) => React.ReactNode;
  /** Show the key beneath the map. Defaults to true for the full variant. */
  legend?: boolean;
  /** Overrides the accessible name of the map. */
  ariaLabel?: string;
  /** Full variant only: take the height of the container instead of deriving it from the width. */
  fill?: boolean;
  /**
   * Full variant only, with `fill`: frame the drawing to its nodes and their
   * captions, so a small box shows the whole map instead of cropping it.
   */
  fit?: boolean;
  /** Full variant only: show the node card over the map. Off when the host shows details elsewhere. */
  details?: boolean;
  /**
   * Full variant only: nodes are still streaming in. While true the map keeps
   * its shape as it grows; when it turns false the map settles once onto its
   * canonical layout. Without it, the map settles after a quiet spell.
   */
  growing?: boolean;
  /** Full variant only: a preview, such as an unconfirmed Route. These nodes draw dashed and empty until they join the map. */
  ghostIds?: string[];
  /** Full variant only: nodes kept on the map but set aside, such as stops off the route. Drawn very quietly. */
  fadedIds?: string[];
};

export function LivingMap(props: LivingMapProps) {
  return props.variant === "mini" ? <MiniMap {...props} /> : <FullMap {...props} />;
}

// ---------------------------------------------------------------------------

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const DOCK_BREAKPOINT = 640;
const CARD_W = 316;

function heightFor(w: number) {
  if (w < 480) return Math.round(Math.min(600, Math.max(440, w * 1.42)));
  if (w < 760) return Math.round(w * 0.84);
  return Math.round(Math.min(660, Math.max(440, w * 0.52)));
}

function FullMap({
  nodes,
  edges,
  states,
  highlight,
  celebrate,
  gapNodeIds,
  heldUpIds,
  inProgressIds,
  neighbours,
  selectedId,
  onSelect,
  className,
  detailHead,
  detailExtra,
  legend = true,
  ariaLabel,
  fill = false,
  fit = false,
  details = true,
  growing,
  ghostIds,
  fadedIds,
}: LivingMapProps) {
  const reduced = useReducedMotion() ?? false;
  const gid = useId().replace(/:/g, "");
  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const nodeElsRef = useRef(new Map<string, SVGGElement>());
  const [engine] = useState(() => new MapMotion());

  const map = useMemo(() => cleanMap(nodes, edges), [nodes, edges]);
  const preview = useMemo(() => new Set(ghostIds ?? []), [ghostIds]);
  const faded = useMemo(() => new Set(fadedIds ?? []), [fadedIds]);
  const lit = useMemo(() => new Set(highlight ?? []), [highlight]);
  const burst = useMemo(() => new Set(celebrate ?? []), [celebrate]);
  const gaps = useMemo(() => new Set(gapNodeIds ?? []), [gapNodeIds]);
  const untangling = useMemo(() => new Set(inProgressIds ?? []), [inProgressIds]);
  const held = useMemo(() => new Set((heldUpIds ?? []).filter((id) => states[id] === "demonstrated")), [heldUpIds, states]);
  const isGap = useCallback((n: MapNode) => gaps.has(n.id) || n.coverage === "not-covered", [gaps]);

  // --- size ---------------------------------------------------------------
  const hasNodes = map.nodes.length > 0;
  const [width, setWidth] = useState<number | null>(null);
  const [fillHeight, setFillHeight] = useState<number | null>(null);
  useIsoLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.floor(rect.width / 8) * 8;
      if (w > 0) setWidth((prev) => (prev === w ? prev : w));
      if (fill) {
        const h = Math.floor(rect.height / 8) * 8;
        if (h > 0) setFillHeight((prev) => (prev === h ? prev : h));
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [hasNodes, fill]);
  const height = fill && fillHeight ? Math.max(320, fillHeight) : width ? heightFor(width) : 440;
  // A fitted map is laid out at `height` but drawn into the box it actually has.
  const boxH = fit && fill && fillHeight ? fillHeight : height;
  // A filled map sits in a fixed-height pane: a card docked beneath it would squeeze the map and re-lay it out.
  const docked = !fill && (width ?? 1000) < DOCK_BREAKPOINT;

  // --- layout (derived during render so the first paint is already laid out) ---
  // Laid out in a snapped frame, then stretched to the real size: small resizes rescale, never reshuffle.
  const frameW = width ? layoutFrame(width) : 0;
  const frameH = layoutFrame(height);
  const frame = `${frameW}x${frameH}`;
  const layoutKey = width ? `${frame}|${map.signature}` : null;
  const [laid, setLaid] = useState<{ key: string; frame: string; layout: Layout; canonical: boolean } | null>(null);
  const layoutInput = (w: number, h: number) => ({
    nodes: map.nodes.map((n) => ({ id: n.id, role: n.role, label: n.label })),
    edges: map.edges,
    width: w,
    height: h,
  });
  let base = laid?.layout ?? null;
  if (width && layoutKey && laid?.key !== layoutKey) {
    // A map growing on screen keeps the picture already shown, so existing nodes barely move.
    // Anything else — first paint, a new frame, nodes leaving — is laid out canonically.
    const grows = laid?.frame === frame && [...laid.layout.nodes.keys()].every((id) => map.byId.has(id));
    base = computeLayout({ ...layoutInput(frameW, frameH), previous: grows ? laid.layout.normalized : undefined });
    setLaid({ key: layoutKey, frame, layout: base, canonical: !grows });
  }
  // Once growth is over, settle once onto the canonical picture, so a reload shows the same map.
  useEffect(() => {
    const delay = settleDelay(growing);
    if (!laid || laid.canonical || delay === null) return;
    const t = setTimeout(
      () => setLaid({ ...laid, layout: computeLayout(layoutInput(laid.layout.width, laid.layout.height)), canonical: true }),
      delay,
    );
    return () => clearTimeout(t);
    // layoutInput reads `map`, whose signature is part of laid.key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [laid, growing]);
  const layout = useMemo(() => (base && width ? fitLayout(base, width, height) : null), [base, width, height]);
  const viewBox = useMemo(() => {
    if (!layout || !width || !fit) return `0 0 ${width} ${height}`;
    const b = fitViewBox(contentBounds(layout), width, boxH);
    return `${b.x} ${b.y} ${b.width} ${b.height}`;
  }, [layout, width, height, boxH, fit]);
  const ghosts = useMemo(() => (layout && neighbours?.length ? placeNeighbours(layout, neighbours) : []), [layout, neighbours]);
  const rimCaptions = useMemo(() => {
    const groups = new Map<string, { label: string; xs: number[]; ys: number[] }>();
    for (const g of ghosts) {
      const e = groups.get(g.outcome.outcomeId) ?? { label: g.outcome.label, xs: [], ys: [] };
      e.xs.push(g.at.x);
      e.ys.push(g.at.y);
      groups.set(g.outcome.outcomeId, e);
    }
    const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
    return [...groups].map(([id, e]) => ({ id, label: e.label, x: mean(e.xs), y: mean(e.ys) }));
  }, [ghosts]);

  // --- motion -------------------------------------------------------------
  // Glide only when the picture really changed (new nodes, a new frame); a stretch or the first paint jumps.
  const shownBase = useRef<Layout | null>(null);
  useIsoLayoutEffect(() => {
    if (!layout) return;
    engine.reduced = reduced;
    engine.setLayout(layout, map.edges, !shownBase.current || shownBase.current === base || reduced);
    shownBase.current = base;
  }, [engine, layout, base, map.edges, reduced]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => engine.setVisible(!!entry?.isIntersecting && !document.hidden), { threshold: 0 });
    io.observe(el);
    const onVis = () => engine.setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [engine, hasNodes]);
  useEffect(() => () => engine.destroy(), [engine]);

  // --- selection, hover, focus ------------------------------------------
  const [innerSel, setInnerSel] = useState<string | null>(null);
  const selected = selectedId !== undefined ? selectedId : innerSel;
  const select = useCallback(
    (id: string | null) => {
      if (selectedId === undefined) setInnerSel(id);
      onSelect?.(id);
    },
    [selectedId, onSelect],
  );
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [focusVisible, setFocusVisible] = useState(false);
  const leaveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const clearLeave = () => clearTimeout(leaveTimer.current);
  useEffect(() => () => clearTimeout(leaveTimer.current), []);

  const activeId = [hoverId, focusId, selected].find((id) => id && map.byId.has(id)) ?? null;
  const activeNode = activeId ? map.byId.get(activeId) : undefined;
  const near = activeId ? map.neighbours.get(activeId) : undefined;
  const pinned = !!activeNode && activeId === selected;

  // stable first-paint positions for nodes
  const mountPos = useRef(new Map<string, string>());
  const startTransform = (id: string) => {
    let t = mountPos.current.get(id);
    if (!t) {
      const p = engine.position(id) ?? layout?.nodes.get(id) ?? { x: 0, y: 0 };
      t = `translate(${round1(p.x)} ${round1(p.y)})`;
      mountPos.current.set(id, t);
    }
    return t;
  };

  // --- keyboard -----------------------------------------------------------
  const focusNode = (id: string) => nodeElsRef.current.get(id)?.focus();
  const travel = (from: string, dx: number, dy: number) => {
    const here = engine.position(from);
    if (!here) return;
    let best: { id: string; score: number } | null = null;
    for (const n of map.nodes) {
      if (n.id === from) continue;
      const p = engine.position(n.id);
      if (!p) continue;
      const vx = p.x - here.x;
      const vy = p.y - here.y;
      const dist = Math.hypot(vx, vy) || 1;
      const cos = (vx * dx + vy * dy) / dist;
      if (cos < 0.45) continue;
      const score = dist * (2 - cos);
      if (!best || score < best.score) best = { id: n.id, score };
    }
    if (best) focusNode(best.id);
  };
  const onNodeKey = (e: React.KeyboardEvent, id: string) => {
    switch (e.key) {
      case "Enter":
      case " ":
        e.preventDefault();
        select(selected === id ? null : id);
        break;
      case "ArrowRight":
        e.preventDefault();
        travel(id, 1, 0);
        break;
      case "ArrowLeft":
        e.preventDefault();
        travel(id, -1, 0);
        break;
      case "ArrowUp":
        e.preventDefault();
        travel(id, 0, -1);
        break;
      case "ArrowDown":
        e.preventDefault();
        travel(id, 0, 1);
        break;
    }
  };
  const onRootKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && (selected || hoverId)) {
      e.stopPropagation();
      setHoverId(null);
      select(null);
    }
  };

  // --- card placement -----------------------------------------------------
  const [cardH, setCardH] = useState(280);
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCardH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeId]);
  const cardStyle = useMemo<React.CSSProperties | undefined>(() => {
    if (!layout || !activeId || docked) return undefined;
    const p = layout.nodes.get(activeId);
    if (!p) return undefined;
    const top = Math.min(Math.max(p.y - cardH / 2, 8), Math.max(8, height - cardH - 8));
    const placeRight = p.x < layout.width * 0.52;
    const w = Math.min(CARD_W, layout.width - 16);
    return placeRight
      ? { top, left: Math.max(8, Math.min(p.x + p.r + 22, layout.width - w - 8)), width: w }
      : { top, right: Math.max(8, Math.min(layout.width - p.x + p.r + 22, layout.width - w - 8)), width: w };
  }, [layout, activeId, docked, cardH, height]);

  const cardId = `${gid}-card`;
  const detailNode = activeNode;
  const card = details && detailNode ? (
    <MapDetailCard
      key={detailNode.id}
      ref={cardRef}
      id={cardId}
      node={detailNode}
      state={states[detailNode.id] ?? "not-yet"}
      isGap={isGap(detailNode)}
      heldUp={held.has(detailNode.id)}
      inProgress={untangling.has(detailNode.id)}
      connections={connectionsFor(detailNode.id, map.edges, map.byId)}
      pinned={pinned}
      states={states}
      onClose={() => select(null)}
      onPick={(id) => {
        setHoverId(null);
        select(id);
        focusNode(id);
      }}
      head={detailHead?.(detailNode)}
      extra={detailExtra?.(detailNode)}
      onPointerEnter={clearLeave}
      onPointerLeave={() => {
        clearLeave();
        leaveTimer.current = setTimeout(() => setHoverId(null), 140);
      }}
      className={docked ? "w-full" : undefined}
    />
  ) : null;

  // --- render -------------------------------------------------------------
  const edgeTypes = useMemo(() => [...new Set(map.edges.map((e) => e.type))], [map.edges]);
  const hasGap = map.nodes.some((n) => isGap(n));
  const hasPartial = map.nodes.some((n) => n.coverage === "partial");
  const hasBefore = map.nodes.some((n) => n.role === "prerequisite");
  const hasBeyond = map.nodes.some((n) => n.role === "next-level");
  const goal = map.nodes.find((n) => n.role === "goal");

  const order = useMemo(() => {
    // draw captions/nodes with the goal on top of the pile
    return [...map.nodes].sort((a, b) => Number(a.role === "goal") - Number(b.role === "goal"));
  }, [map.nodes]);

  if (!map.nodes.length) {
    return (
      <div className={className} data-variant="full">
        <EmptyMap reduced={reduced} />
      </div>
    );
  }

  const summary = `${map.nodes.length} ideas on your map`;

  return (
    <div className={cn(className, fill && "flex flex-col")} data-variant="full" onKeyDown={onRootKey}>
      <div
        ref={wrapRef}
        className={cn("relative w-full touch-manipulation select-none", fill && "flex-1 overflow-hidden", fill && !fit && "min-h-[20rem]")}
        style={fill ? undefined : { height }}
      >
        {!layout || !width ? (
          <MapSkeleton reduced={reduced} />
        ) : (
          <svg
            width={width}
            height={boxH}
            viewBox={viewBox}
            role="group"
            aria-label={ariaLabel ?? `Your learning map. ${summary}. Tab through the ideas, or use the arrow keys.`}
            className="block overflow-visible"
            onClick={(e) => {
              if (!(e.target as Element).closest("[data-node]")) select(null);
            }}
          >
            <MapDefs gid={gid} />

            {/* atmosphere: where you're headed, what came before, what's beyond */}
            <g aria-hidden pointerEvents="none">
              {goal && layout.nodes.get(goal.id) && (
                <ellipse
                  cx={layout.nodes.get(goal.id)!.x}
                  cy={layout.nodes.get(goal.id)!.y}
                  rx={Math.min(width, height) * 0.62}
                  ry={Math.min(width, height) * 0.5}
                  fill={`url(#${zoneId(gid, "heart")})`}
                  opacity={0.75}
                />
              )}
              {hasBefore && (
                <ellipse
                  cx={layout.center.x - layout.dir.x * layout.reach * 0.66}
                  cy={layout.center.y - layout.dir.y * layout.reach * 0.66}
                  rx={Math.min(width, height) * 0.42}
                  ry={Math.min(width, height) * 0.3}
                  fill={`url(#${zoneId(gid, "before")})`}
                  opacity={0.7}
                />
              )}
              {hasBeyond && (
                <ellipse
                  cx={layout.center.x + layout.dir.x * layout.reach * 0.66}
                  cy={layout.center.y + layout.dir.y * layout.reach * 0.66}
                  rx={Math.min(width, height) * 0.42}
                  ry={Math.min(width, height) * 0.3}
                  fill={`url(#${zoneId(gid, "beyond")})`}
                  opacity={0.85}
                />
              )}
              {hasBefore && (
                <text x={14} y={height - 12} className="fill-ink-faint font-mono" style={{ fontSize: 10.5, letterSpacing: "0.14em" }}>
                  BEFORE
                </text>
              )}
              {hasBeyond && (
                <text x={width - 14} y={22} textAnchor="end" className="fill-dusk font-mono" style={{ fontSize: 10.5, letterSpacing: "0.14em" }}>
                  BEYOND
                </text>
              )}
            </g>

            {/* neighbours from other outcomes: a soft glow in that outcome's colour, a whisker back to the idea it links */}
            {ghosts.length > 0 && (
              <g aria-hidden pointerEvents="none">
                <filter id={`${gid}-nb-blur`} x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation={layout.compact ? 6 : 9} />
                </filter>
                {ghosts.map((g) => (
                  <circle key={`glow-${g.nodeId}`} cx={g.at.x} cy={g.at.y} r={layout.compact ? 11 : 16} fill={outcomeColor(g.outcome.outcomeId)} opacity={0.2} filter={`url(#${gid}-nb-blur)`} />
                ))}
                {ghosts.map((g) => (
                  <line
                    key={`whisker-${g.nodeId}`}
                    x1={g.from.x}
                    y1={g.from.y}
                    x2={g.at.x}
                    y2={g.at.y}
                    stroke={outcomeColor(g.outcome.outcomeId)}
                    strokeWidth={1}
                    strokeDasharray="1.5 4"
                    strokeLinecap="round"
                    opacity={0.35}
                  />
                ))}
              </g>
            )}

            {/* edges */}
            <g fill="none" aria-hidden>
              {map.edges.map((e) => {
                const touches = activeId === e.from || activeId === e.to;
                const sparks = burst.has(e.from) || burst.has(e.to);
                return (
                  <EdgeView
                    key={e.key}
                    engine={engine}
                    edgeKey={e.key}
                    type={e.type}
                    gid={gid}
                    dimmed={!!activeId && !touches}
                    emphasised={touches}
                    sparks={sparks && !reduced}
                    soft={faded.has(e.from) || faded.has(e.to) ? "faded" : preview.has(e.from) || preview.has(e.to) ? "ghost" : null}
                  />
                );
              })}
            </g>

            {/* nodes */}
            {order.map((n) => {
              const p = layout.nodes.get(n.id);
              if (!p) return null;
              const state = states[n.id] ?? "not-yet";
              const gap = isGap(n);
              const isActive = activeId === n.id;
              const related = !activeId || isActive || near?.has(n.id);
              const dist = Math.hypot(p.x - layout.center.x, p.y - layout.center.y);
              const delay = reduced ? 0 : Math.min(0.9, (dist / Math.max(1, layout.reach)) * 0.7) + (n.role === "goal" ? 0 : 0.12);
              const quiet = state === "not-yet" || gap;
              return (
                <g
                  key={n.id}
                  ref={(el) => {
                    if (el) nodeElsRef.current.set(n.id, el);
                    else nodeElsRef.current.delete(n.id);
                    engine.registerNode(n.id, el);
                  }}
                  transform={startTransform(n.id)}
                  data-node={n.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${nodeAriaLabel(n, state, gap, held.has(n.id))}${untangling.has(n.id) ? ", Untangle in progress" : ""}`}
                  aria-pressed={selected === n.id}
                  aria-describedby={isActive && detailNode ? cardId : undefined}
                  className="cursor-pointer outline-none transition-opacity duration-300"
                  style={{ opacity: faded.has(n.id) ? 0.2 : related ? 1 : 0.42 }}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse") return;
                    clearLeave();
                    setHoverId(n.id);
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType !== "mouse") return;
                    clearLeave();
                    leaveTimer.current = setTimeout(() => setHoverId(null), 140);
                  }}
                  onClick={() => select(selected === n.id ? null : n.id)}
                  onFocus={(e) => {
                    setFocusId(n.id);
                    setFocusVisible(e.currentTarget.matches(":focus-visible"));
                  }}
                  onBlur={() => {
                    setFocusId((cur) => (cur === n.id ? null : cur));
                    setFocusVisible(false);
                  }}
                  onKeyDown={(e) => onNodeKey(e, n.id)}
                >
                  {/* generous, invisible hit target */}
                  <circle r={p.r + 12} fill="transparent" />
                  <NodeVisual
                    r={p.r}
                    role={p.role}
                    state={state}
                    coverage={n.coverage}
                    gap={gap}
                    highlighted={lit.has(n.id)}
                    celebrating={burst.has(n.id)}
                    selected={selected === n.id}
                    active={isActive}
                    focusRing={focusVisible && focusId === n.id}
                    heldUp={held.has(n.id)}
                    animated={!reduced}
                    glowId={glowId(gid)}
                    delay={delay}
                    ghost={preview.has(n.id)}
                  />
                  <motion.g
                    initial={reduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: delay + 0.25 }}
                  >
                    <text
                      y={p.r + 7 + p.fontSize * 0.86}
                      textAnchor="middle"
                      className={cn("pointer-events-none", p.role === "goal" ? "font-display" : "font-sans", quiet ? "fill-ink-soft" : "fill-ink")}
                      style={{
                        fontSize: p.fontSize,
                        fontWeight: p.role === "goal" ? 500 : 480,
                        fontVariationSettings: p.role === "goal" ? '"SOFT" 60, "WONK" 0' : undefined,
                        paintOrder: "stroke",
                        stroke: "var(--color-paper)",
                        strokeWidth: 4.5,
                        strokeLinejoin: "round",
                      }}
                    >
                      {p.lines.map((line, i) => (
                        <tspan key={i} x={0} dy={i === 0 ? 0 : p.lineHeight}>
                          {line}
                        </tspan>
                      ))}
                      {untangling.has(n.id) && (
                        <tspan x={0} dy={p.lineHeight} className="fill-living" style={{ fontSize: p.fontSize * 0.8 }}>
                          Untangle in progress
                        </tspan>
                      )}
                    </text>
                  </motion.g>
                </g>
              );
            })}

            {/* the neighbours themselves, and a quiet caption at the rim for each outcome they're from */}
            {ghosts.length > 0 && (
              <g aria-hidden>
                {ghosts.map((g) => (
                  <g key={`ghost-${g.nodeId}`}>
                    <title>{`${g.label}, from ${g.outcome.label}`}</title>
                    <circle
                      cx={g.at.x}
                      cy={g.at.y}
                      r={layout.compact ? 4.5 : 6.5}
                      className="fill-paper-raised"
                      stroke={outcomeColor(g.outcome.outcomeId)}
                      strokeWidth={1.2}
                      strokeDasharray="2 2"
                      opacity={0.75}
                    />
                  </g>
                ))}
                {rimCaptions.map((c) => (
                  <text
                    key={`more-${c.id}`}
                    x={Math.min(width - 12, Math.max(12, c.x))}
                    y={Math.min(height - 6, c.y + (layout.compact ? 18 : 24))}
                    textAnchor={c.x < width * 0.2 ? "start" : c.x > width * 0.8 ? "end" : "middle"}
                    className="font-display italic"
                    fill={outcomeColor(c.id)}
                    pointerEvents="none"
                    style={{ fontSize: layout.compact ? 9.5 : 11, paintOrder: "stroke", stroke: "var(--color-paper)", strokeWidth: 3, strokeLinejoin: "round" }}
                  >
                    more in {shortLabel(c.label)}
                  </text>
                ))}
              </g>
            )}
          </svg>
        )}

        {/* floating card (wide screens) */}
        {!docked && layout && (
          <AnimatePresence>
            {card && cardStyle && (
              <motion.div
                key="float"
                className="absolute z-10"
                style={cardStyle}
                initial={reduced ? false : { opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                {card}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* docked card (phones): sits under the map, never over it */}
      {docked && (
        <AnimatePresence initial={false}>
          {card && (
            <motion.div
              key="dock"
              className="mt-3 overflow-hidden"
              initial={reduced ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="pb-1">{card}</div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {legend && <MapLegend showGap={hasGap} showPartial={hasPartial} showHeldUp={held.size > 0} edgeTypes={edgeTypes} />}

      <p className="sr-only" aria-live="polite">
        {selected && map.byId.get(selected)
          ? `${map.byId.get(selected)!.label}. ${ROLE_COPY[map.byId.get(selected)!.role]}. ${STATE_COPY[states[selected] ?? "not-yet"].label}. ${map.byId.get(selected)!.description}`
          : ""}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------

/** An outcome's label, short enough for a caption at the map's rim. */
function shortLabel(label: string, max = 28) {
  if (label.length <= max) return label;
  const cut = label.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 12 ? cut.lastIndexOf(" ") : max).trimEnd()}…`;
}

function EdgeView({
  engine,
  edgeKey,
  type,
  gid,
  dimmed,
  emphasised,
  sparks,
  soft = null,
}: {
  engine: MapMotion;
  edgeKey: string;
  type: keyof typeof EDGE_STYLE;
  gid: string;
  dimmed: boolean;
  emphasised: boolean;
  sparks: boolean;
  /** A preview edge draws dashed and light; an edge to a set-aside node nearly vanishes. */
  soft?: "ghost" | "faded" | null;
}) {
  const style = EDGE_STYLE[type];
  const path = useRef<SVGPathElement>(null);
  const spark = useRef<SVGPathElement>(null);
  const label = useRef<SVGGElement>(null);

  useIsoLayoutEffect(() => {
    const els: EdgeEls = { path: path.current, spark: spark.current, label: label.current };
    engine.registerEdge(edgeKey, els);
    return () => engine.registerEdge(edgeKey, null);
  }, [engine, edgeKey, sparks, emphasised]);

  return (
    <g className="transition-opacity duration-300" style={{ opacity: soft === "faded" ? 0.08 : dimmed ? 0.22 : soft === "ghost" ? 0.55 : 1 }}>
      <path
        ref={path}
        className={style.stroke}
        strokeWidth={emphasised ? style.width + 0.7 : style.width}
        strokeDasharray={style.dash ?? (soft === "ghost" ? "4 5" : undefined)}
        strokeLinecap={style.cap}
        markerEnd={style.arrow ? `url(#${arrowId(gid, type)})` : undefined}
        style={{ transition: "stroke-width 0.3s" }}
      />
      {sparks && (
        <motion.path
          ref={spark}
          className="stroke-living-bright"
          strokeWidth={2.6}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 1 }}
          animate={{ pathLength: 1, opacity: [1, 1, 0] }}
          transition={{ duration: 1.3, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        />
      )}
      {emphasised && (
        <g ref={label} pointerEvents="none">
          <text
            textAnchor="middle"
            className="fill-ink-soft font-mono"
            style={{ fontSize: 9.5, letterSpacing: "0.08em", paintOrder: "stroke", stroke: "var(--color-paper)", strokeWidth: 4, strokeLinejoin: "round" }}
          >
            {style.caption}
          </text>
        </g>
      )}
    </g>
  );
}

function MapSkeleton({ reduced }: { reduced: boolean }) {
  return (
    <div className="absolute inset-0 grid place-items-center" aria-hidden>
      <div className={cn("size-16 rounded-full border border-dashed border-ink-faint/50", !reduced && "animate-breathe")} />
    </div>
  );
}

function EmptyMap({ reduced }: { reduced: boolean }) {
  return (
    <div className="grid min-h-[22rem] place-items-center rounded-[var(--radius-card)] border border-dashed border-rule px-6 text-center">
      <div>
        <svg viewBox="0 0 160 100" className="mx-auto mb-4 h-24 w-auto" aria-hidden>
          <g fill="none" className="stroke-ink-faint/60" strokeWidth="1.2" strokeDasharray="2 5" strokeLinecap="round">
            <path d="M34 70 Q52 50 80 48 Q108 46 126 30" />
          </g>
          <circle cx="34" cy="70" r="6" fill="none" className="stroke-ink-faint/70" strokeWidth="1.2" strokeDasharray="2 3.5" />
          <circle cx="126" cy="30" r="7" fill="none" className="stroke-dusk/70" strokeWidth="1.2" strokeDasharray="2 3.5" />
          <circle cx="80" cy="48" r="12" className={cn("fill-living-wash stroke-living/50", !reduced && "animate-breathe")} strokeWidth="1.4" style={{ transformBox: "fill-box", transformOrigin: "center" }} />
        </svg>
        <p className="display text-lead">Your map is waiting for its first idea.</p>
        <p className="mx-auto mt-1.5 max-w-xs text-body text-ink-soft">Ideas will appear here, one by one, as Broadly works out what you&rsquo;re building toward.</p>
      </div>
    </div>
  );
}
