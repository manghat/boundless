"use client";
/** Sort or match: put items in order with up and down buttons, or pick each left's right from a list. */
import { useId, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { SortOrMatch } from "../schema";

function hash(s: string): number {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 2147483647;
  return h || 1;
}

/** A shuffle seeded from text, so server and client agree, that never starts solved. */
export function startingOrder<T>(items: readonly T[], seed: string): T[] {
  const a = [...items];
  let s = hash(seed);
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  if (a.length > 1 && a.every((v, k) => v === items[k])) a.push(a.shift()!);
  return a;
}

/** The order with item `k` moved one place by `d` (-1 up, 1 down); unchanged past either end. */
export function moveItem<T>(order: readonly T[], k: number, d: -1 | 1): T[] {
  const j = k + d;
  if (j < 0 || j >= order.length) return [...order];
  const a = [...order];
  [a[k], a[j]] = [a[j]!, a[k]!];
  return a;
}

const row = (checked: boolean, right: boolean) =>
  cn(
    "rounded-[var(--radius-control)] border px-2 py-1 transition-colors duration-200 motion-reduce:transition-none",
    checked ? (right ? "border-living bg-living-wash" : "border-ember bg-ember-wash") : "border-rule bg-paper-raised",
  );

function Verdict({ right }: { right: boolean }) {
  return (
    <span className="w-5 text-center text-small" aria-label={right ? "in place" : "not yet"} role="img">
      {right ? "✓" : "↻"}
    </span>
  );
}

export function SortOrMatchView({ sortOrMatch: w }: { sortOrMatch: SortOrMatch }) {
  const id = useId();
  const seed = `${w.title}|${w.prompt}`;
  const [order, setOrder] = useState(() => startingOrder(w.order ?? [], seed));
  const rights = useMemo(() => startingOrder((w.pairs ?? []).map((p) => p.right), seed), [w.pairs, seed]);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const right = (k: number) => (w.mode === "order" ? order[k] === w.order?.[k] : picks[w.pairs![k]!.left] === w.pairs![k]!.right);
  const count = w.mode === "order" ? order.length : (w.pairs?.length ?? 0);
  const allRight = Array.from({ length: count }, (_, k) => right(k)).every(Boolean);
  const move = (k: number, d: -1 | 1) => {
    setChecked(false);
    setOrder((o) => moveItem(o, k, d));
  };

  return (
    <div>
      <p className="text-body text-ink">{w.prompt}</p>
      {w.mode === "order" ? (
        <ol className="mt-3 grid gap-1.5">
          {order.map((item, k) => (
            <li key={item} className={cn("flex items-center gap-2", row(checked, right(k)))}>
              <span className="w-5 font-mono text-small text-ink-faint">{k + 1}</span>
              <span className="min-w-0 flex-1 text-body">{item}</span>
              {checked ? <Verdict right={right(k)} /> : null}
              <Button type="button" variant="secondary" aria-label={`Move ${item} up`} disabled={k === 0} onClick={() => move(k, -1)} className="h-11 motion-reduce:transition-none w-11 px-0">
                ↑
              </Button>
              <Button type="button" variant="secondary" aria-label={`Move ${item} down`} disabled={k === order.length - 1} onClick={() => move(k, 1)} className="h-11 motion-reduce:transition-none w-11 px-0">
                ↓
              </Button>
            </li>
          ))}
        </ol>
      ) : (
        <ul className="mt-3 grid gap-1.5">
          {(w.pairs ?? []).map((p, k) => (
            <li key={p.left} className={cn("grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_1.25rem] items-center gap-2", row(checked, right(k)))}>
              <label htmlFor={`${id}-${k}`} className="text-body">
                {p.left}
              </label>
              <select
                id={`${id}-${k}`}
                value={picks[p.left] ?? ""}
                onChange={(e) => {
                  setChecked(false);
                  setPicks((s) => ({ ...s, [p.left]: e.target.value }));
                }}
                className="h-11 motion-reduce:transition-none min-w-0 rounded-[var(--radius-control)] border border-rule bg-paper px-2 text-body"
              >
                <option value="">Choose…</option>
                {rights.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              {checked ? <Verdict right={right(k)} /> : <span />}
            </li>
          ))}
        </ul>
      )}
      <Button type="button" className="mt-3 h-11 px-4 motion-reduce:transition-none" onClick={() => setChecked(true)}>
        See how it sits
      </Button>
      <p className="mt-3 text-body text-ink" aria-live="polite">
        {checked ? (
          <>
            <span className="font-medium">{allRight ? "That's it. " : "Not all in place yet. "}</span>
            {allRight ? w.explain : "The ones marked ↻ want another look."}
          </>
        ) : null}
      </p>
    </div>
  );
}
