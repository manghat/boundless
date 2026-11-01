"use client";
/**
 * What the plot and figure share: Broadly tone colours, number formatting,
 * labelled sliders with value readouts, and the readout list.
 */
import { useId, useState } from "react";
import { evalExpr } from "../expr";
import type { Param, Readout, Tone } from "../schema";

export const STROKE: Record<Tone, string> = {
  living: "var(--color-living)",
  ember: "var(--color-ember-deep)",
  dusk: "var(--color-dusk)",
  clay: "var(--color-clay)",
  ink: "var(--color-ink)",
};
export const WASH: Record<Tone, string> = {
  living: "var(--color-living-wash)",
  ember: "var(--color-ember-wash)",
  dusk: "var(--color-dusk-wash)",
  clay: "var(--color-clay-wash)",
  ink: "var(--color-paper-deep)",
};

/** A number for people: rounded, grouped, and a dash when it isn't finite. */
export const fmt = (v: number, digits = 2) => (Number.isFinite(v) ? Number(v.toFixed(digits)).toLocaleString("en", { maximumFractionDigits: digits }) : "—");
const withUnit = (s: string, unit: string | null | undefined) => (unit ? `${s} ${unit}` : s);

/** The sliders' values, starting where the spec says. */
export function useParamValues(params: readonly Param[]) {
  const [vals, setVals] = useState<Record<string, number>>(() => Object.fromEntries(params.map((p) => [p.name, p.value])));
  return [vals, (name: string, v: number) => setVals((s) => ({ ...s, [name]: v }))] as const;
}

/** One labelled range input per param, each with its value read out. Native ranges work by touch and keyboard. */
export function Sliders({ params, vals, set }: { params: readonly Param[]; vals: Record<string, number>; set: (name: string, v: number) => void }) {
  const id = useId();
  if (!params.length) return null;
  return (
    <div className="mt-3 grid gap-1">
      {params.map((p) => {
        const reading = withUnit(fmt(vals[p.name]!, 3), p.unit);
        return (
          <div key={p.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3">
            <label htmlFor={`${id}-${p.name}`} className="text-ui text-ink-soft">
              {p.label}
            </label>
            <output htmlFor={`${id}-${p.name}`} className="font-mono text-ui tabular-nums text-ink">
              {reading}
            </output>
            <input
              id={`${id}-${p.name}`}
              type="range"
              min={p.min}
              max={p.max}
              step={p.step}
              value={vals[p.name]}
              aria-valuetext={reading}
              onChange={(e) => set(p.name, Number(e.target.value))}
              className="col-span-2 h-11 w-full cursor-pointer touch-manipulation accent-[var(--color-living)]"
            />
          </div>
        );
      })}
    </div>
  );
}

/** Values worked out from the sliders, announced politely as they change. */
export function Readouts({ readouts, vals }: { readouts: readonly Readout[] | null | undefined; vals: Record<string, number> }) {
  if (!readouts?.length) return null;
  return (
    <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-rule-soft pt-3" aria-live="polite">
      {readouts.map((r) => (
        <div key={r.label}>
          <dt className="eyebrow">{r.label}</dt>
          <dd className="font-mono text-body tabular-nums text-ink">{withUnit(fmt(evalExpr(r.expr, vals), r.digits ?? 2), r.unit)}</dd>
        </div>
      ))}
    </dl>
  );
}
