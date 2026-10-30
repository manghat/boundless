"use client";
/** The plot: curves in x and the params on a full-width SVG, with sliders, markers and readouts. */
import { useId, useMemo } from "react";
import { evalExpr } from "../expr";
import type { Plot } from "../schema";
import { fmt, Readouts, Sliders, STROKE, useParamValues } from "./controls";

const W = 340;
const H = 230;
const L = 46;
const R = 10;
const T = 10;
const B = 34;
const SAMPLES = 240;

function ticks(min: number, max: number, n = 5) {
  const raw = (max - min) / n;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(Number(v.toFixed(10)));
  return out;
}

export function PlotView({ plot: w }: { plot: Plot }) {
  const [vals, set] = useParamValues(w.params);
  const clip = `plot-${useId().replace(/:/g, "")}`;
  const sx = (x: number) => L + ((x - w.x.min) / (w.x.max - w.x.min)) * (W - L - R);
  const sy = (y: number) => H - B - ((y - w.y.min) / (w.y.max - w.y.min)) * (H - T - B);
  const paths = useMemo(
    () =>
      w.curves.map((c) => {
        let d = "";
        let pen = false;
        const span = w.y.max - w.y.min;
        for (let i = 0; i <= SAMPLES; i++) {
          const x = w.x.min + ((w.x.max - w.x.min) * i) / SAMPLES;
          const y = evalExpr(c.expr, { ...vals, x });
          if (!Number.isFinite(y) || y < w.y.min - span * 4 || y > w.y.max + span * 4) {
            pen = false;
            continue;
          }
          d += `${pen ? "L" : "M"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`;
          pen = true;
        }
        return d;
      }),
    // sx and sy only read w.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [w, vals],
  );
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full select-none" role="img" aria-label={`${w.title}: ${w.y.label} against ${w.x.label}`}>
        <defs>
          <clipPath id={clip}>
            <rect x={L} y={T} width={W - L - R} height={H - T - B} />
          </clipPath>
        </defs>
        {ticks(w.x.min, w.x.max).map((t) => (
          <g key={`x${t}`}>
            <line x1={sx(t)} x2={sx(t)} y1={T} y2={H - B} stroke="var(--color-rule-soft)" />
            <text x={sx(t)} y={H - B + 13} textAnchor="middle" fontSize="9" fill="var(--color-ink-faint)" className="font-mono">
              {fmt(t, 3)}
            </text>
          </g>
        ))}
        {ticks(w.y.min, w.y.max, 4).map((t) => (
          <g key={`y${t}`}>
            <line x1={L} x2={W - R} y1={sy(t)} y2={sy(t)} stroke="var(--color-rule-soft)" />
            <text x={L - 4} y={sy(t) + 3} textAnchor="end" fontSize="9" fill="var(--color-ink-faint)" className="font-mono">
              {fmt(t, 3)}
            </text>
          </g>
        ))}
        <rect x={L} y={T} width={W - L - R} height={H - T - B} fill="none" stroke="var(--color-rule)" />
        <text x={(L + W - R) / 2} y={H - 4} textAnchor="middle" fontSize="10" fill="var(--color-ink-soft)">
          {w.x.label}
        </text>
        <text x={10} y={(T + H - B) / 2} textAnchor="middle" fontSize="10" fill="var(--color-ink-soft)" transform={`rotate(-90 10 ${(T + H - B) / 2})`}>
          {w.y.label}
        </text>
        <g clipPath={`url(#${clip})`}>
          {paths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={STROKE[w.curves[i]!.tone]} strokeWidth={2.2} strokeDasharray={w.curves[i]!.dashed ? "5 4" : undefined} strokeLinejoin="round" />
          ))}
          {w.markers?.map((m, i) => {
            const x = evalExpr(m.x, vals);
            const y = evalExpr(m.y, vals);
            if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
            return <circle key={i} cx={sx(x)} cy={sy(y)} r={5} fill="var(--color-paper-raised)" stroke={STROKE[m.tone]} strokeWidth={2.2} />;
          })}
        </g>
      </svg>
      <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-small text-ink-soft">
        {w.curves.map((c) => (
          <li key={c.label} className="flex items-center gap-1.5">
            <svg width="18" height="6" aria-hidden>
              <line x1="0" y1="3" x2="18" y2="3" stroke={STROKE[c.tone]} strokeWidth="2.2" strokeDasharray={c.dashed ? "4 3" : undefined} />
            </svg>
            {c.label}
          </li>
        ))}
        {w.markers?.map((m) => (
          <li key={m.label} className="flex items-center gap-1.5">
            <svg width="10" height="10" aria-hidden>
              <circle cx="5" cy="5" r="3.5" fill="var(--color-paper-raised)" stroke={STROKE[m.tone]} strokeWidth="2" />
            </svg>
            {m.label}
          </li>
        ))}
      </ul>
      <Sliders params={w.params} vals={vals} set={set} />
      <Readouts readouts={w.readouts} vals={vals} />
    </div>
  );
}
