"use client";
/**
 * The figure: SVG primitives on a clipped canvas. Static, it is a precise
 * picture; with params, a small scene the sliders move.
 */
import { useId } from "react";
import { evalExpr } from "../expr";
import { arcPoint } from "../geometry";
import type { Figure, Shape, Tone } from "../schema";
import { fmt, Readouts, Sliders, STROKE, useParamValues, WASH } from "./controls";

const n = (v: number) => Number(v.toFixed(2));

/** An SVG arc path from `from` to `to` degrees, anticlockwise on screen. */
export function arcPath(cx: number, cy: number, r: number, from: number, to: number): string {
  const sweep = Math.max(-359.99, Math.min(359.99, to - from));
  const [x1, y1] = arcPoint(cx, cy, r, from);
  const [x2, y2] = arcPoint(cx, cy, r, from + sweep);
  return `M${n(x1)},${n(y1)} A${n(r)},${n(r)} 0 ${Math.abs(sweep) > 180 ? 1 : 0} ${sweep > 0 ? 0 : 1} ${n(x2)},${n(y2)}`;
}

function ShapeView({ s, vals, arrowId }: { s: Shape; vals: Record<string, number>; arrowId: (t: Tone) => string }) {
  const e = (v: string | number) => evalExpr(v, vals);
  const stroke = STROKE[s.tone];
  switch (s.type) {
    case "line":
      return (
        <line
          x1={e(s.x1)} y1={e(s.y1)} x2={e(s.x2)} y2={e(s.y2)}
          stroke={stroke} strokeWidth={2} strokeDasharray={s.dashed ? "5 4" : undefined}
          markerEnd={s.arrow ? `url(#${arrowId(s.tone)})` : undefined}
        />
      );
    case "polygon":
      return <polygon points={s.points.map(([x, y]) => `${e(x)},${e(y)}`).join(" ")} fill={s.fill ? WASH[s.tone] : "none"} stroke={stroke} strokeWidth={1.8} strokeLinejoin="round" />;
    case "circle":
      return <circle cx={e(s.cx)} cy={e(s.cy)} r={Math.max(0, e(s.r))} fill={s.fill ? WASH[s.tone] : "none"} stroke={stroke} strokeWidth={2} />;
    case "rect": {
      const [x, y, w, h] = [e(s.x), e(s.y), e(s.width), e(s.height)];
      return <rect x={Math.min(x, x + w)} y={Math.min(y, y + h)} width={Math.abs(w)} height={Math.abs(h)} fill={s.fill ? WASH[s.tone] : "none"} stroke={stroke} strokeWidth={1.8} />;
    }
    case "arc": {
      const d = arcPath(e(s.cx), e(s.cy), Math.max(0, e(s.r)), e(s.from), e(s.to));
      return <path d={d} fill="none" stroke={stroke} strokeWidth={2} strokeDasharray={s.dashed ? "5 4" : undefined} markerEnd={s.arrow ? `url(#${arrowId(s.tone)})` : undefined} />;
    }
    case "text":
      return (
        <text x={e(s.x)} y={e(s.y)} fontSize={12} fill={stroke}>
          {s.text}
          {s.value == null ? "" : fmt(e(s.value), s.digits ?? 2)}
          {s.value != null && s.unit ? s.unit : ""}
        </text>
      );
  }
}

export function FigureView({ figure: w }: { figure: Figure }) {
  const [vals, set] = useParamValues(w.params);
  const base = `fig-${useId().replace(/:/g, "")}`;
  const arrowId = (t: Tone) => `${base}-arrow-${t}`;
  const arrowTones = [...new Set(w.shapes.flatMap((s) => ((s.type === "line" || s.type === "arc") && s.arrow ? [s.tone] : [])))];
  return (
    <div>
      <svg viewBox={`0 0 ${w.width} ${w.height}`} className="w-full select-none overflow-hidden" role="img" aria-label={w.title}>
        {arrowTones.length ? (
          <defs>
            {arrowTones.map((t) => (
              <marker key={t} id={arrowId(t)} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" fill={STROKE[t]} />
              </marker>
            ))}
          </defs>
        ) : null}
        <rect width={w.width} height={w.height} fill="var(--color-paper-sunk)" />
        {w.shapes.map((s, i) => (
          <ShapeView key={i} s={s} vals={vals} arrowId={arrowId} />
        ))}
      </svg>
      <Sliders params={w.params} vals={vals} set={set} />
      <Readouts readouts={w.readouts} vals={vals} />
    </div>
  );
}
