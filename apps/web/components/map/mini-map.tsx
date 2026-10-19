"use client";
import { useId, useMemo } from "react";
import { useReducedMotion } from "motion/react";
import type { ProgressState } from "@/lib/learning/schemas";
import type { LivingMapProps } from "./living-map";
import { cleanMap } from "./map-data";
import { computeLayout } from "./layout";
import { edgeGeometry, hash01 } from "./geometry";
import { NodeVisual } from "./node-visual";
import { glowId, MapDefs, zoneId } from "./map-defs";
import { EDGE_STYLE } from "./visual-language";

const W = 240;
const H = 150;

/**
 * A tiny, still, gorgeous thumbnail of the map: same visual language, no
 * captions (except for highlighted concepts), no interaction. Fully
 * server-renderable — the layout is deterministic.
 */
export function MiniMap({ nodes, edges, states, highlight, gapNodeIds, className }: LivingMapProps) {
  const gid = useId().replace(/:/g, "");
  const reduced = useReducedMotion() ?? false;
  const map = useMemo(() => cleanMap(nodes, edges), [nodes, edges]);
  const layout = useMemo(
    () =>
      computeLayout({
        nodes: map.nodes.map((n) => ({ id: n.id, role: n.role, label: n.label })),
        edges: map.edges,
        width: W,
        height: H,
        compact: true,
      }),
    [map],
  );
  const lit = useMemo(() => new Set(highlight ?? []), [highlight]);
  const gaps = useMemo(() => new Set(gapNodeIds ?? []), [gapNodeIds]);

  const counts = { engaged: 0, demonstrated: 0, gaps: 0 };
  for (const n of map.nodes) {
    const s = states[n.id];
    if (s === "engaged") counts.engaged++;
    if (s === "demonstrated") counts.demonstrated++;
    if (gaps.has(n.id) || n.coverage === "not-covered") counts.gaps++;
  }
  const label = map.nodes.length
    ? `Learning map with ${map.nodes.length} ideas: ${counts.demonstrated} demonstrated, ${counts.engaged} engaged, ${counts.gaps} still gaps.`
    : "An empty learning map.";

  const goal = map.nodes.find((n) => n.role === "goal");
  const goalAt = goal ? layout.nodes.get(goal.id) : undefined;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={className ?? "h-auto w-full"}
      role="img"
      aria-label={label}
      data-variant="mini"
      preserveAspectRatio="xMidYMid meet"
    >
      <MapDefs gid={gid} />
      {goalAt && <ellipse cx={goalAt.x} cy={goalAt.y} rx={W * 0.36} ry={H * 0.46} fill={`url(#${zoneId(gid, "heart")})`} opacity={0.7} />}

      {map.nodes.length === 0 && (
        <g className="stroke-ink-faint/60" fill="none" strokeWidth="1" strokeDasharray="2 4" strokeLinecap="round">
          <circle cx={W / 2} cy={H / 2} r="14" />
          <circle cx={W / 2 - 52} cy={H / 2 + 22} r="6" />
          <circle cx={W / 2 + 56} cy={H / 2 - 24} r="6" />
        </g>
      )}

      <g fill="none" aria-hidden>
        {map.edges.map((e) => {
          const a = layout.nodes.get(e.from);
          const b = layout.nodes.get(e.to);
          if (!a || !b) return null;
          const s = EDGE_STYLE[e.type];
          const g = edgeGeometry(a, b, a.r, b.r, (hash01(e.key) - 0.5) * 0.24, false);
          return (
            <path
              key={e.key}
              d={g.d}
              className={s.stroke}
              strokeWidth={Math.max(0.7, s.width * 0.55)}
              strokeDasharray={s.dash ? (e.type === "adjacent-to" ? "0.1 3" : "3.5 3") : undefined}
              strokeLinecap={s.cap}
            />
          );
        })}
      </g>

      {map.nodes.map((n) => {
        const labelAbove = map.nodes.filter((m) => lit.has(m.id)).findIndex((m) => m.id === n.id) % 2 === 1;
        const p = layout.nodes.get(n.id);
        if (!p) return null;
        const state: ProgressState = states[n.id] ?? "not-yet";
        const highlighted = lit.has(n.id);
        return (
          <g key={n.id} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}>
            <NodeVisual
              r={p.r}
              role={p.role}
              state={state}
              coverage={n.coverage}
              gap={gaps.has(n.id) || n.coverage === "not-covered"}
              highlighted={highlighted}
              celebrating={false}
              selected={false}
              active={false}
              focusRing={false}
              animated={false}
              pulse={highlighted && !reduced}
              compact
              glowId={glowId(gid)}
            />
            {highlighted && n.label && (
              <text
                y={labelAbove ? -p.r - 6 : p.r + 11}
                textAnchor="middle"
                className="fill-ink"
                style={{ fontSize: 8.5, fontWeight: 550, paintOrder: "stroke", stroke: "var(--color-paper)", strokeWidth: 3, strokeLinejoin: "round" }}
              >
                {n.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
