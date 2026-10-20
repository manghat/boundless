"use client";
import { useMemo, useRef, useState } from "react";
import { Eye, Play } from "lucide-react";
import type { SegmentKind } from "@/lib/learning/schemas";
import { formatTime } from "@/lib/learning/map";
import { cn } from "@/lib/cn";
import { segmentKind, TONE_LABEL, type SegmentTone } from "./copy";

export type PartialSegment =
  | {
      start?: number;
      end?: number;
      title?: string;
      summary?: string;
      kind?: SegmentKind;
      conceptIds?: ReadonlyArray<string | undefined>;
      onScreen?: string | null;
    }
  | undefined;

type Seg = {
  i: number;
  start: number;
  end: number;
  title?: string;
  summary?: string;
  kind?: SegmentKind;
  conceptIds: string[];
  onScreen?: string | null;
};

/** Meaning rides on fill, pattern and a marker — never colour alone. */
const TONE_CLASS: Record<SegmentTone, string> = {
  teach: "bg-ink-soft/80 text-ink-soft",
  show: "bg-ember text-ember",
  frame: "bg-clay-wash text-clay ring-1 ring-inset ring-clay/50",
  tangent: "pattern-useful bg-dusk-wash text-dusk",
  skippable: "pattern-skip bg-clay-wash text-clay ring-1 ring-inset ring-clay/30",
};

const minutes = (s: number) => {
  const m = Math.round(s / 60);
  return m < 1 ? "under a minute" : m === 1 ? "about a minute" : `about ${m} minutes`;
};

export function SegmentRibbon({
  segments,
  conceptLabels,
  knownDuration,
  streaming,
}: {
  segments: ReadonlyArray<PartialSegment>;
  conceptLabels: Record<string, string>;
  knownDuration: number | null;
  streaming: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [rove, setRove] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const ready = useMemo<Seg[]>(() => {
    const out: Seg[] = [];
    segments.forEach((s, i) => {
      if (!s || typeof s.start !== "number" || typeof s.end !== "number" || s.end <= s.start) return;
      out.push({
        i,
        start: s.start,
        end: s.end,
        title: s.title,
        summary: s.summary,
        kind: s.kind,
        conceptIds: (s.conceptIds ?? []).filter((c): c is string => typeof c === "string"),
        onScreen: s.onScreen,
      });
    });
    return out;
  }, [segments]);

  const maxEnd = ready.reduce((m, s) => Math.max(m, s.end), 0);
  const total = Math.max(knownDuration ?? 0, maxEnd, 1);
  const activeIdx = hover ?? pinned;
  const active = ready.find((s) => s.i === activeIdx) ?? null;
  const demos = ready.filter((s) => segmentKind(s.kind)?.tone === "show").length;
  const tonesPresent = Array.from(new Set(ready.map((s) => (segmentKind(s.kind)?.tone ?? "teach")))) as SegmentTone[];

  const toggle = (i: number) => setPinned((cur) => (cur === i ? null : i));

  return (
    <div>
      <style>{`
        @keyframes r-grow { from { opacity: 0; transform: scaleX(0); } to { opacity: 1; transform: scaleX(1); } }
        @keyframes r-drop { from { opacity: 0; transform: translateY(-6px) scale(0.6); } to { opacity: 1; transform: none; } }
        @keyframes r-sweep { 0% { left: 0%; opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { left: 100%; opacity: 0; } }
      `}</style>

      <div className="relative pt-6" role="group" aria-label="Timeline of the video, in order">
        {ready.length === 0 ? (
          <div className="relative h-8 rounded-md border border-dashed border-ink-faint/50">
            <span
              className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-living shadow-[0_0_0_6px_color-mix(in_oklch,var(--color-living)_20%,transparent)]"
              style={{ animation: "r-sweep 3.6s ease-in-out infinite" }}
              aria-hidden
            />
          </div>
        ) : (
          <div className="relative h-8">
            {ready.map((s, n) => {
              const tone = segmentKind(s.kind)?.tone ?? "teach";
              const left = (s.start / total) * 100;
              const width = Math.max(((s.end - s.start) / total) * 100, 0.4);
              const isActive = activeIdx === s.i;
              return (
                <div
                  key={s.i}
                  className="absolute inset-y-0 px-px transition-[left,width] duration-500 ease-[var(--ease-out-soft)]"
                  style={{ left: `${left}%`, width: `${width}%` }}
                >
                  {tone === "show" && (
                    <span
                      className="pointer-events-none absolute -top-6 left-1/2 z-10 grid size-5 -translate-x-1/2 place-items-center rounded-full bg-ember text-paper ring-2 ring-paper-sunk"
                      style={{ animation: `r-drop 0.5s ${(n % 8) * 0.04 + 0.25}s var(--ease-spring) both` }}
                      aria-hidden
                    >
                      <Play className="size-2.5 translate-x-[0.5px] fill-current" />
                    </span>
                  )}
                  <button
                    type="button"
                    ref={(el) => {
                      refs.current[n] = el;
                    }}
                    tabIndex={rove === n ? 0 : -1}
                    aria-pressed={pinned === s.i}
                    aria-label={`${formatTime(s.start)} to ${formatTime(s.end)}: ${s.title ?? "Next stretch"}${segmentKind(s.kind) ? `, ${segmentKind(s.kind)!.label}` : ""}`}
                    onMouseEnter={() => setHover(s.i)}
                    onMouseLeave={() => setHover((h) => (h === s.i ? null : h))}
                    onFocus={() => {
                      setHover(s.i);
                      setRove(n);
                    }}
                    onBlur={() => setHover((h) => (h === s.i ? null : h))}
                    onClick={() => toggle(s.i)}
                    onKeyDown={(e) => {
                      const move = (to: number) => {
                        e.preventDefault();
                        const t = Math.max(0, Math.min(ready.length - 1, to));
                        setRove(t);
                        refs.current[t]?.focus();
                      };
                      if (e.key === "ArrowRight") move(n + 1);
                      else if (e.key === "ArrowLeft") move(n - 1);
                      else if (e.key === "Home") move(0);
                      else if (e.key === "End") move(ready.length - 1);
                      else if (e.key === "Escape") {
                        setPinned(null);
                        setHover(null);
                      }
                    }}
                    className={cn(
                      "block size-full origin-left rounded-[3px] outline-none transition-[transform,filter,box-shadow] duration-200 ease-[var(--ease-out-soft)]",
                      "hover:-translate-y-0.5 hover:brightness-110 focus-visible:-translate-y-0.5 focus-visible:shadow-[0_0_0_2px_var(--color-paper-sunk),0_0_0_4px_var(--color-living)]",
                      TONE_CLASS[tone],
                      isActive && "-translate-y-0.5 shadow-[0_0_0_2px_var(--color-paper-sunk),0_0_0_4px_var(--color-ink)]",
                    )}
                    style={{ animation: `r-grow 0.6s ${(n % 8) * 0.04}s var(--ease-out-soft) both` }}
                  />
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-1.5 flex justify-between font-mono text-[0.625rem] text-ink-faint" aria-hidden>
          {ready.length === 0 ? (
            <span>0:00</span>
          ) : (
            [0, 0.25, 0.5, 0.75, 1].map((f) => <span key={f}>{formatTime(total * f)}</span>)
          )}
        </div>
      </div>

      <div className="mt-3 min-h-[5.5rem]" aria-live="polite">
        {active ? (
          <div className="max-w-2xl">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="eyebrow">
                {formatTime(active.start)} – {formatTime(active.end)} · {minutes(active.end - active.start)}
              </span>
              {segmentKind(active.kind) && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.6875rem] font-medium",
                    segmentKind(active.kind)?.tone === "show" ? "bg-ember-wash text-ember-deep" : "bg-paper-deep text-ink-soft",
                  )}
                >
                  {segmentKind(active.kind)?.tone === "show" && <Play className="size-2.5 fill-current" aria-hidden />}
                  {segmentKind(active.kind)?.label}
                </span>
              )}
            </p>
            <p className="display mt-1 text-[1rem] font-medium">{active.title ?? "…"}</p>
            {active.summary && <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-ink-soft">{active.summary}</p>}
            {active.onScreen && (
              <p className="mt-1.5 flex items-start gap-2 text-[0.8125rem] leading-relaxed text-ink">
                <Eye className="mt-0.5 size-3.5 shrink-0 text-ember-deep" aria-hidden />
                <span>
                  <span className="font-medium">On screen: </span>
                  {active.onScreen}
                </span>
              </p>
            )}
            {active.conceptIds.length > 0 && (
              <p className="mt-2 flex flex-wrap gap-1">
                {active.conceptIds.slice(0, 6).map((id) => (
                  <span key={id} className="rounded border border-rule-soft px-1.5 py-px text-[0.6875rem] text-ink-soft">
                    {conceptLabels[id] ?? id}
                  </span>
                ))}
              </p>
            )}
          </div>
        ) : (
          <p className="max-w-md text-[0.8125rem] text-ink-faint">
            {ready.length === 0
              ? "Marking where the explaining happens, and where something is shown on screen…"
              : streaming
                ? "Stretches settle onto the timeline as Broadly reaches them."
                : demos > 0
                  ? `${demos === 1 ? "One stretch is" : `${demos} stretches are`} shown rather than said — marked with a play dot. Hover or tap any stretch to see what’s in it.`
                  : "Hover or tap any stretch to see what’s in it."}
          </p>
        )}
      </div>

      {ready.length > 0 && (
        <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[0.6875rem] text-ink-soft" aria-label="Timeline key">
          {tonesPresent.map((t) => (
            <li key={t} className="inline-flex items-center gap-2">
              <span className={cn("inline-block h-2 w-4 rounded-[2px]", TONE_CLASS[t])} aria-hidden />
              {TONE_LABEL[t]}
            </li>
          ))}
        </ul>
      )}

      {ready.length > 0 && (
        <details className="group mt-4 border-t border-rule-soft pt-3">
          <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded text-[0.8125rem] text-ink-soft hover:text-ink [&::-webkit-details-marker]:hidden">
            <span className="grid size-4 place-items-center rounded border border-rule text-[0.6875rem] transition-transform group-open:rotate-45" aria-hidden>
              +
            </span>
            Walk through all {ready.length} stretches
          </summary>
          <ol className="mt-2 divide-y divide-rule-soft">
            {ready.map((s) => (
              <li key={s.i} className="grid grid-cols-[3.5rem_1fr] gap-x-3 py-2">
                <span className="pt-0.5 font-mono text-[0.6875rem] text-ink-faint">{formatTime(s.start)}</span>
                <span>
                  <span className="text-[0.8125rem] font-medium">{s.title}</span>
                  {segmentKind(s.kind) && <span className="ml-2 text-[0.6875rem] text-ink-faint">{segmentKind(s.kind)!.label}</span>}
                  {s.summary && <span className="mt-0.5 block text-[0.75rem] leading-relaxed text-ink-soft">{s.summary}</span>}
                </span>
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}
