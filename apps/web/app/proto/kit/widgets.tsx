"use client";
/**
 * PROTOTYPE (#224, throwaway). The four kit widgets, on plain SVG and Broadly tokens.
 * Phone-first: full-width SVG, 44px touch targets, native range inputs and selects.
 * Motion is CSS transitions only, which globals.css cuts under prefers-reduced-motion.
 */
import { useId, useMemo, useState } from "react";
import { ev } from "./expr";
import type { Figure, Interactive, Param, Plot, SortOrMatch, Stepper } from "./kit";

type Tone = "living" | "ember" | "dusk" | "clay" | "ink";
const STROKE: Record<Tone, string> = {
  living: "var(--color-living)",
  ember: "var(--color-ember-deep)",
  dusk: "var(--color-dusk)",
  clay: "var(--color-clay)",
  ink: "var(--color-ink)",
};
const WASH: Record<Tone, string> = {
  living: "var(--color-living-wash)",
  ember: "var(--color-ember-wash)",
  dusk: "var(--color-dusk-wash)",
  clay: "var(--color-clay-wash)",
  ink: "var(--color-paper-deep)",
};

const fmt = (v: number, digits = 2) => (Number.isFinite(v) ? Number(v.toFixed(digits)).toLocaleString("en", { maximumFractionDigits: digits }) : "—");

function useParams(params: Param[]) {
  const [vals, setVals] = useState(() => Object.fromEntries(params.map((p) => [p.name, p.value])) as Record<string, number>);
  return [vals, (name: string, v: number) => setVals((s) => ({ ...s, [name]: v }))] as const;
}

function Sliders({ params, vals, set }: { params: Param[]; vals: Record<string, number>; set: (n: string, v: number) => void }) {
  const id = useId();
  if (!params.length) return null;
  return (
    <div className="mt-3 grid gap-1">
      {params.map((p) => (
        <div key={p.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3">
          <label htmlFor={`${id}-${p.name}`} className="text-ui text-ink-soft">
            {p.label}
          </label>
          <output htmlFor={`${id}-${p.name}`} className="font-mono text-ui tabular-nums text-ink">
            {fmt(vals[p.name]!, 3)}
            {p.unit ? ` ${p.unit}` : ""}
          </output>
          <input
            id={`${id}-${p.name}`}
            type="range"
            min={p.min}
            max={p.max}
            step={p.step}
            value={vals[p.name]}
            onChange={(e) => set(p.name, Number(e.target.value))}
            className="col-span-2 h-11 w-full cursor-pointer accent-[var(--color-living)] touch-manipulation"
          />
        </div>
      ))}
    </div>
  );
}

function Readouts({ readouts, vals }: { readouts: Plot["readouts"]; vals: Record<string, number> }) {
  if (!readouts?.length) return null;
  return (
    <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-rule-soft pt-3" aria-live="polite">
      {readouts.map((r) => (
        <div key={r.label}>
          <dt className="eyebrow">{r.label}</dt>
          <dd className="font-mono text-body tabular-nums text-ink">
            {fmt(ev(r.expr, vals), r.digits ?? 2)}
            {r.unit ? ` ${r.unit}` : ""}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function ticks(min: number, max: number, n = 5) {
  const raw = (max - min) / n;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(Number(v.toFixed(10)));
  return out;
}

export function PlotView({ w }: { w: Plot }) {
  const [vals, set] = useParams(w.params);
  const clip = useId().replace(/:/g, "");
  const W = 340, H = 230, L = 46, R = 10, T = 10, B = 34;
  const sx = (x: number) => L + ((x - w.x.min) / (w.x.max - w.x.min)) * (W - L - R);
  const sy = (y: number) => H - B - ((y - w.y.min) / (w.y.max - w.y.min)) * (H - T - B);
  const paths = useMemo(
    () =>
      w.curves.map((c) => {
        let d = "", pen = false;
        const span = w.y.max - w.y.min;
        for (let i = 0; i <= 240; i++) {
          const x = w.x.min + ((w.x.max - w.x.min) * i) / 240;
          const y = ev(c.expr, { ...vals, x });
          if (!Number.isFinite(y) || y < w.y.min - span * 4 || y > w.y.max + span * 4) {
            pen = false;
            continue;
          }
          d += `${pen ? "L" : "M"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`;
          pen = true;
        }
        return d;
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [w, vals],
  );
  const desc = `${w.title}. ${w.curves.map((c) => c.label).join("; ")}. ${w.x.label} from ${w.x.min} to ${w.x.max}.`;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full select-none" role="img" aria-label={desc}>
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
            const x = ev(m.x, vals), y = ev(m.y, vals);
            if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
            return (
              <g key={i} transform={`translate(${sx(x)},${sy(y)})`}>
                <circle r={5} fill="var(--color-paper-raised)" stroke={STROKE[m.tone]} strokeWidth={2.2} />
              </g>
            );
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

const MARK: Record<Stepper["states"][number]["items"][number]["mark"], string> = {
  focus: "border-living bg-living-wash text-ink ring-2 ring-living font-medium",
  done: "border-living/40 bg-paper-sunk text-ink-soft",
  out: "border-rule-soft bg-transparent text-ink-faint line-through decoration-clay",
  plain: "border-rule bg-paper-raised text-ink",
};
const MARK_WORD = { focus: "now", done: "settled", out: "ruled out", plain: "" } as const;

export function StepperView({ w }: { w: Stepper }) {
  const [i, setI] = useState(0);
  const s = w.states[i]!;
  return (
    <div>
      <ol
        className={w.layout === "grid" ? "grid gap-2" : "flex flex-wrap gap-1.5"}
        style={w.layout === "grid" ? { gridTemplateColumns: `repeat(${w.columns ?? 2}, minmax(0, 1fr))` } : undefined}
        aria-label={`State ${i + 1} of ${w.states.length}`}
      >
        {s.items.map((it, k) => (
          <li
            key={k}
            className={`min-w-10 rounded-[var(--radius-control)] border px-2 py-1.5 text-center transition-colors duration-300 ${MARK[it.mark]}`}
            aria-label={`${it.label}${it.sub ? `, ${it.sub}` : ""}${MARK_WORD[it.mark] ? `, ${MARK_WORD[it.mark]}` : ""}`}
          >
            <div className="font-mono text-ui">{it.label}</div>
            {it.sub ? <div className="text-caption text-ink-faint no-underline">{it.sub}</div> : null}
            {it.mark === "focus" ? <div aria-hidden className="mx-auto mt-0.5 h-0 w-0 border-x-4 border-b-4 border-x-transparent border-b-living" /> : null}
          </li>
        ))}
      </ol>
      <p className="mt-3 min-h-10 text-body text-ink" aria-live="polite">
        {s.note}
      </p>
      <div className="mt-2 flex items-center gap-2">
        <button type="button" onClick={() => setI((v) => Math.max(0, v - 1))} disabled={i === 0} className="h-11 rounded-[var(--radius-control)] border border-rule px-4 text-ui disabled:opacity-40">
          Back
        </button>
        <button type="button" onClick={() => setI((v) => Math.min(w.states.length - 1, v + 1))} disabled={i === w.states.length - 1} className="h-11 rounded-[var(--radius-control)] bg-living px-4 text-ui font-medium text-paper disabled:opacity-40">
          Next
        </button>
        <span className="ml-auto font-mono text-small tabular-nums text-ink-faint">
          {i + 1} / {w.states.length}
        </span>
      </div>
      <p className="mt-2 flex flex-wrap gap-3 text-caption text-ink-faint">
        <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm ring-2 ring-living" />now</span>
        <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm border border-living/40 bg-paper-sunk" />settled</span>
        <span className="line-through decoration-clay">ruled out</span>
      </p>
    </div>
  );
}

/** Deterministic shuffle so server and client agree. */
function shuffle<T>(xs: readonly T[], seed: number): T[] {
  const a = [...xs];
  let s = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  // Never start already solved.
  if (a.every((v, k) => v === xs[k]) && a.length > 1) a.push(a.shift()!);
  return a;
}

export function SortOrMatchView({ w }: { w: SortOrMatch }) {
  const seed = w.title.length * 31 + w.prompt.length;
  const [order, setOrder] = useState(() => shuffle(w.order ?? [], seed));
  const rights = useMemo(() => shuffle((w.pairs ?? []).map((p) => p.right), seed), [w.pairs, seed]);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const move = (k: number, d: number) => {
    setChecked(false);
    setOrder((o) => {
      const a = [...o];
      [a[k], a[k + d]] = [a[k + d]!, a[k]!];
      return a;
    });
  };
  const right = (k: number) => (w.mode === "order" ? order[k] === w.order?.[k] : picks[w.pairs![k]!.left] === w.pairs![k]!.right);
  const n = w.mode === "order" ? order.length : w.pairs?.length ?? 0;
  const allRight = Array.from({ length: n }, (_, k) => right(k)).every(Boolean);
  return (
    <div>
      <p className="text-body text-ink">{w.prompt}</p>
      {w.mode === "order" ? (
        <ol className="mt-3 grid gap-1.5">
          {order.map((item, k) => (
            <li key={item} className={`flex items-center gap-2 rounded-[var(--radius-control)] border px-2 py-1 transition-colors ${checked ? (right(k) ? "border-living bg-living-wash" : "border-ember bg-ember-wash") : "border-rule bg-paper-raised"}`}>
              <span className="w-5 font-mono text-small text-ink-faint">{k + 1}</span>
              <span className="flex-1 text-body">{item}</span>
              {checked ? <span className="text-small" aria-label={right(k) ? "in place" : "not yet"}>{right(k) ? "✓" : "↻"}</span> : null}
              <button type="button" aria-label={`Move ${item} up`} disabled={k === 0} onClick={() => move(k, -1)} className="h-11 w-11 rounded-[var(--radius-control)] border border-rule-soft text-ink-soft disabled:opacity-30">↑</button>
              <button type="button" aria-label={`Move ${item} down`} disabled={k === order.length - 1} onClick={() => move(k, 1)} className="h-11 w-11 rounded-[var(--radius-control)] border border-rule-soft text-ink-soft disabled:opacity-30">↓</button>
            </li>
          ))}
        </ol>
      ) : (
        <ul className="mt-3 grid gap-1.5">
          {w.pairs!.map((p, k) => (
            <li key={p.left} className={`grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_1.25rem] items-center gap-2 rounded-[var(--radius-control)] border px-2 py-1 ${checked ? (right(k) ? "border-living bg-living-wash" : "border-ember bg-ember-wash") : "border-rule bg-paper-raised"}`}>
              <label htmlFor={`m-${seed}-${k}`} className="text-body">{p.left}</label>
              <select
                id={`m-${seed}-${k}`}
                value={picks[p.left] ?? ""}
                onChange={(e) => (setChecked(false), setPicks((s) => ({ ...s, [p.left]: e.target.value })))}
                className="h-11 rounded-[var(--radius-control)] border border-rule bg-paper px-2 text-body"
              >
                <option value="">Choose…</option>
                {rights.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <span className="text-small" aria-label={checked ? (right(k) ? "matches" : "not yet") : undefined}>{checked ? (right(k) ? "✓" : "↻") : ""}</span>
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={() => setChecked(true)} className="mt-3 h-11 rounded-[var(--radius-control)] bg-living px-4 text-ui font-medium text-paper">
        See how it sits
      </button>
      {checked ? (
        <p className="mt-3 text-body text-ink" aria-live="polite">
          <span className="font-medium">{allRight ? "That's it. " : "Not all in place yet. "}</span>
          {allRight ? w.explain : "The ones marked ↻ want another look."}
        </p>
      ) : null}
    </div>
  );
}

export function FigureView({ w }: { w: Figure }) {
  const [vals, set] = useParams(w.params);
  const e = (c: string | number) => ev(c, vals);
  return (
    <div>
      <svg viewBox={`0 0 ${w.width} ${w.height}`} className="w-full select-none" role="img" aria-label={`${w.title}. ${w.caption}`} style={{ overflow: "hidden" }}>
        <rect width={w.width} height={w.height} fill="var(--color-paper-sunk)" />
        {w.shapes.map((s, i) => {
          const stroke = STROKE[s.tone];
          if (s.type === "line")
            return (
              <g key={i}>
                <line x1={e(s.x1)} y1={e(s.y1)} x2={e(s.x2)} y2={e(s.y2)} stroke={stroke} strokeWidth={2} strokeDasharray={s.dashed ? "5 4" : undefined} />
                {s.arrow ? <circle cx={e(s.x2)} cy={e(s.y2)} r={3} fill={stroke} /> : null}
              </g>
            );
          if (s.type === "polygon")
            return <polygon key={i} points={s.points.map(([x, y]) => `${e(x)},${e(y)}`).join(" ")} fill={s.fill ? WASH[s.tone] : "none"} fillOpacity={s.fill ? 0.85 : undefined} stroke={stroke} strokeWidth={1.8} strokeLinejoin="round" />;
          if (s.type === "circle") return <circle key={i} cx={e(s.cx)} cy={e(s.cy)} r={Math.max(0, e(s.r))} fill={s.fill ? stroke : "none"} stroke={stroke} strokeWidth={2} />;
          return (
            <text key={i} x={e(s.x)} y={e(s.y)} fontSize={12} fill={stroke}>
              {s.text}
            </text>
          );
        })}
      </svg>
      <Sliders params={w.params} vals={vals} set={set} />
      <Readouts readouts={w.readouts} vals={vals} />
    </div>
  );
}

export function InteractiveView({ w }: { w: Interactive }) {
  return (
    <figure className="card p-4">
      <figcaption className="mb-3">
        <div className="eyebrow">Fiddle · {w.kind}</div>
        <div className="display text-lead text-ink">{w.title}</div>
        {"caption" in w ? <p className="mt-1 text-ui text-ink-soft">{w.caption}</p> : null}
      </figcaption>
      {w.kind === "plot" ? <PlotView w={w} /> : w.kind === "stepper" ? <StepperView w={w} /> : w.kind === "sortOrMatch" ? <SortOrMatchView w={w} /> : <FigureView w={w} />}
    </figure>
  );
}
