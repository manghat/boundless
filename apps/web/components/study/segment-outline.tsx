"use client";
import { useState } from "react";
import { Check, Pause, Play } from "lucide-react";
import { coveredFraction, formatTime } from "@/lib/learning/map";
import type { CoverageRanges } from "@/lib/learning/schemas";
import { cn } from "@/lib/cn";
import { Switch } from "./switch";
import { FitChip } from "./guidance-rail";
import { isDemonstration, kindLabel, spanWords, watchedWords, type StudySegment } from "./model";

/**
 * The whole video as a list: a keyboard- and screen-reader-friendly twin of
 * the ribbon, with the guidance for every stretch up front so you can plan.
 */
export function SegmentOutline({
  segments,
  coverage,
  currentIndex,
  playing,
  onJump,
}: {
  segments: StudySegment[];
  coverage: CoverageRanges;
  currentIndex: number;
  playing: boolean;
  onJump: (index: number) => void;
}) {
  const [onlyWorth, setOnlyWorth] = useState(false);
  const skippable = segments.filter((s) => s.fit === "skip");
  const shown = onlyWorth ? segments.filter((s) => s.fit !== "skip") : segments;

  return (
    <section aria-labelledby="study-outline-h">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h2 id="study-outline-h" className="eyebrow">The whole video</h2>
          <p className="display mt-1 text-2xl">Part by part</p>
        </div>
        {skippable.length > 0 && (
          <Switch
            className="w-auto"
            checked={onlyWorth}
            onChange={setOnlyWorth}
            label="Only what’s worth it"
            hint={`Hides ${skippable.length} skippable ${skippable.length === 1 ? "part" : "parts"}`}
          />
        )}
      </div>

      <ol className="mt-4 divide-y divide-rule-soft border-y border-rule-soft">
        {shown.map((s) => {
          const current = s.index === currentIndex;
          const frac = coveredFraction(coverage, s.start, s.end);
          const watched = watchedWords(frac);
          const kind = kindLabel(s.kind);
          return (
            <li key={s.index}>
              <button
                type="button"
                onClick={() => onJump(s.index)}
                aria-current={current ? "true" : undefined}
                className={cn(
                  "group grid w-full grid-cols-[2.75rem_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 px-2 py-3.5 text-left transition-colors sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:px-3",
                  current ? "bg-paper-sunk" : "hover:bg-paper-sunk/60",
                )}
              >
                <span className="pt-0.5 font-mono text-[0.75rem] tabular-nums text-ink-faint">
                  {current ? (
                    playing ? (
                      <Play className="size-3.5 fill-current text-living" aria-label="Playing now" />
                    ) : (
                      <Pause className="size-3.5 fill-current text-ink-soft" aria-label="Paused here" />
                    )
                  ) : (
                    formatTime(s.start)
                  )}
                </span>
                <span className={cn("min-w-0", s.fit === "skip" && !current && "opacity-75")}>
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="text-[0.9375rem] font-medium leading-snug">{s.title}</span>
                    {isDemonstration(s) && (
                      <span className="inline-flex items-center gap-1 text-[0.6875rem] text-ink-soft">
                        <span aria-hidden className="size-1.5 rotate-45 rounded-[1px] bg-ink" />
                        {kind}
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-[0.8125rem] leading-snug text-ink-soft">{s.guidance}</span>
                </span>
                <span className="flex flex-col items-end gap-1.5">
                  <FitChip fit={s.fit} />
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 text-[0.6875rem]",
                      watched === "Watched" ? "text-living" : "text-ink-faint",
                    )}
                  >
                    {watched === "Watched" && <Check className="size-3" aria-hidden />}
                    {watched}
                    <span className="sr-only">, {spanWords(s.end - s.start)} long</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {onlyWorth && skippable.length > 0 && (
        <p className="mt-3 text-[0.8125rem] text-ink-faint">
          {spanWords(skippable.reduce((a, s) => a + (s.end - s.start), 0))} of skippable material tucked away.
        </p>
      )}
    </section>
  );
}
