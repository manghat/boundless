"use client";
/**
 * Fit: the candid verdict first. A friend's one-line headline, a ribbon that
 * shows which moments are worth your time, and the reasoning one tap away.
 */
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatTime } from "@/lib/learning/map";
import type { SegmentFit } from "@/lib/learning/schemas";
import { CONFIDENCE_WORDS, minutesPhrase, VERDICT_WORDS, worthTime, type SegmentCall } from "./derive";
import type { AttachmentEntry } from "./types";
import { Disclosure, ErrorNote, SkeletonLines } from "./ui";
import { SectionHead } from "@/components/ui/section-head";

const FIT_WORDS: Record<SegmentFit, string> = {
  core: "Core — watch closely",
  useful: "Useful, with a caveat",
  skip: "Safe to skip",
};

function VerdictMark({ verdict }: { verdict: keyof typeof VERDICT_WORDS }) {
  return (
    <svg viewBox="0 0 16 16" className={cn("size-4 shrink-0", verdict === "strong" ? "text-living" : verdict === "partial" ? "text-ember-deep" : "text-ink-faint")} aria-hidden>
      <circle cx="8" cy="8" r="6.4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      {verdict === "strong" ? <circle cx="8" cy="8" r="6.4" fill="currentColor" /> : null}
      {verdict === "partial" ? <path d="M8 1.6 A6.4 6.4 0 0 0 8 14.4 Z" fill="currentColor" /> : null}
      {verdict === "low" ? <path d="M5 8h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /> : null}
    </svg>
  );
}

export function FitPanel({
  entries,
  outcomeId,
  onRefresh,
  onRetry,
  onHighlight,
  onAddResource,
}: {
  entries: AttachmentEntry[];
  outcomeId: string;
  onRefresh: (attachmentId: string) => void;
  onRetry: (attachmentId: string) => void;
  onHighlight: (nodeIds: string[]) => void;
  onAddResource: () => void;
}) {
  return (
    <section aria-labelledby="fit-title" className="animate-rise">
      <SectionHead label="Fit" />
      <h2 id="fit-title" className="sr-only">
        How well this fits your outcome
      </h2>
      {entries.length === 0 ? (
        <div className="mt-3">
          <p className="display text-lead leading-snug text-ink-soft">Nothing attached yet.</p>
          <p className="mt-1 text-ui leading-relaxed text-ink-soft">
            Attach a resource and Broadly will tell you, plainly, how much of it is worth your time.{" "}
            <button type="button" onClick={onAddResource} className="font-medium text-living underline-offset-4 hover:underline">
              Add one
            </button>
            .
          </p>
        </div>
      ) : (
        <div className="mt-3 divide-y divide-rule-soft">
          {entries.map((entry, i) => (
            <FitBlock
              key={entry.attachment.id}
              entry={entry}
              outcomeId={outcomeId}
              showTitle={entries.length > 1}
              first={i === 0}
              onRefresh={() => onRefresh(entry.attachment.id)}
              onRetry={() => onRetry(entry.attachment.id)}
              onHighlight={onHighlight}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function FitBlock({
  entry,
  outcomeId,
  showTitle,
  first,
  onRefresh,
  onRetry,
  onHighlight,
}: {
  entry: AttachmentEntry;
  outcomeId: string;
  showTitle: boolean;
  first: boolean;
  onRefresh: () => void;
  onRetry: () => void;
  onHighlight: (nodeIds: string[]) => void;
}) {
  const { attachment, view, run, stale } = entry;
  const fit = view.fit;
  const working = run && run.status !== "error" && run.status !== "saving";
  const typing = Boolean(working && fit && !fit.rationale);
  const worth = worthTime(view.segments, attachment.resource.segments);

  return (
    <div className={cn(!first && "pt-5", "pb-5 first:pt-0 last:pb-0")}>
      {showTitle ? <p className="mb-1.5 line-clamp-1 text-small text-ink-faint">{attachment.resource.title}</p> : null}

      {fit?.verdict ? (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-small">
          <span className="inline-flex items-center gap-1.5 font-medium text-ink">
            <VerdictMark verdict={fit.verdict} />
            {VERDICT_WORDS[fit.verdict]}
          </span>
          {fit.confidence ? <span className="text-ink-faint">· {CONFIDENCE_WORDS[fit.confidence]}</span> : null}
        </div>
      ) : null}

      {fit?.headline ? (
        <p className="display mt-1.5 text-lead leading-snug">
          {fit.headline}
          {typing ? <span className="ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[0.1em] animate-pulse bg-living align-baseline" aria-hidden /> : null}
        </p>
      ) : run?.status === "error" ? null : working || (!fit && !attachment.plan) ? (
        <SkeletonLines lines={2} className="mt-3" label="Judging the fit" />
      ) : null}

      {run?.status === "error" ? (
        <ErrorNote
          className="mt-3"
          title="Broadly couldn't finish this plan."
          action={
            <Button size="sm" variant="secondary" onClick={onRetry}>
              <RefreshCw className="size-3.5" aria-hidden /> Try again
            </Button>
          }
        >
          {run.error}
        </ErrorNote>
      ) : null}

      {view.segments.length > 0 ? <FitRibbon entry={entry} outcomeId={outcomeId} onHighlight={onHighlight} worth={worth} /> : null}

      {fit?.rationale ? (
        <Disclosure label="Why we think so" openLabel="Hide the reasoning" className="mt-3">
          <p className="text-ui leading-relaxed text-ink-soft">{fit.rationale}</p>
        </Disclosure>
      ) : null}

      {fit?.salvage && fit.verdict !== "strong" ? (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 rounded-lg bg-ember-wash px-3 py-2.5"
        >
          <p className="eyebrow !text-ember-deep">Still worth it if…</p>
          <p className="mt-1 text-ui leading-relaxed text-ink">{fit.salvage}</p>
        </motion.div>
      ) : null}

      {stale ? (
        <div className="mt-3 rounded-lg border border-ember/40 bg-ember-wash/70 px-3 py-2.5">
          <p className="text-ui font-medium text-ink">This plan was made for your earlier wording.</p>
          {(attachment.planStatement?.capability ?? attachment.planForLabel) ? (
            <p className="mt-0.5 text-small italic text-ink-soft">“{attachment.planStatement?.capability ?? attachment.planForLabel}”</p>
          ) : null}
          <Button size="sm" variant="secondary" className="mt-2" onClick={onRefresh} disabled={Boolean(working)}>
            <RefreshCw className={cn("size-3.5", working && "motion-safe:animate-spin")} aria-hidden />
            {working ? "Refreshing…" : "Refresh for your new wording"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Ribbon
// ---------------------------------------------------------------------------

const RIBBON_STYLE: Record<SegmentFit, string> = {
  core: "bg-living",
  useful: "bg-ember-wash text-ember pattern-useful ring-1 ring-inset ring-ember/40",
  skip: "bg-clay-wash text-clay pattern-skip ring-1 ring-inset ring-clay/30",
};

function FitRibbon({
  entry,
  outcomeId,
  worth,
  onHighlight,
}: {
  entry: AttachmentEntry;
  outcomeId: string;
  worth: { worth: number; total: number } | null;
  onHighlight: (nodeIds: string[]) => void;
}) {
  const { attachment, view } = entry;
  const segs = attachment.resource.segments;
  const [active, setActive] = useState<SegmentCall | null>(null);
  const reduce = useReducedMotion();
  const calls = [...view.segments].sort((a, b) => a.index - b.index).filter((c) => segs[c.index]);
  const activeSeg = active ? segs[active.index] : null;

  return (
    <div className="mt-4">
      <ul className="flex h-3 items-stretch gap-[2px]" aria-label="Which moments are worth your time">
        {calls.map((c, n) => {
          const seg = segs[c.index]!;
          const demo = seg.kind === "demonstration" || seg.kind === "worked-example";
          return (
            <motion.li
              key={c.index}
              className="relative min-w-[3px]"
              style={{ flexGrow: Math.max(1, seg.end - seg.start), flexBasis: 0 }}
              initial={reduce ? false : { opacity: 0, scaleY: 0.2 }}
              animate={{ opacity: 1, scaleY: 1 }}
              transition={{ delay: reduce ? 0 : Math.min(n, 12) * 0.03, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              {demo ? (
                <span className="absolute -top-2 left-1/2 size-1.5 -translate-x-1/2 rotate-45 bg-ink" aria-hidden />
              ) : null}
              <Link
                href={`/o/${outcomeId}/watch/${attachment.id}?t=${Math.round(seg.start)}`}
                aria-label={`${formatTime(seg.start)}, ${seg.title}. ${FIT_WORDS[c.fit]}${demo ? ". Shown on screen" : ""}. Open in the study view.`}
                onMouseEnter={() => {
                  setActive(c);
                  onHighlight(seg.conceptIds);
                }}
                onMouseLeave={() => {
                  setActive(null);
                  onHighlight([]);
                }}
                onFocus={() => {
                  setActive(c);
                  onHighlight(seg.conceptIds);
                }}
                onBlur={() => {
                  setActive(null);
                  onHighlight([]);
                }}
                className={cn(
                  "block h-full w-full rounded-[3px] transition-[transform,filter] duration-200 hover:scale-y-[1.35] hover:brightness-110 focus-visible:scale-y-[1.35]",
                  RIBBON_STYLE[c.fit],
                  active?.index === c.index && "scale-y-[1.35]",
                )}
              />
            </motion.li>
          );
        })}
      </ul>

      <div className="mt-2 min-h-[2.5rem] text-small leading-snug">
        {activeSeg && active ? (
          <p>
            <span className="font-mono text-caption text-ink-faint">
              {formatTime(activeSeg.start)}–{formatTime(activeSeg.end)}
            </span>{" "}
            <span className="font-medium text-ink">{activeSeg.title}</span> <span className="text-ink-faint">· {FIT_WORDS[active.fit]}</span>
            {active.guidance ? <span className="mt-0.5 block text-ink-soft">{active.guidance}</span> : null}
          </p>
        ) : worth ? (
          <p className="text-ink-soft">
            {worth.worth >= worth.total ? (
              <>All {minutesPhrase(worth.total)} is worth your time.</>
            ) : (
              <>
                <span className="font-medium text-ink">{minutesPhrase(worth.worth)}</span> of {minutesPhrase(worth.total)} is worth your time.
              </>
            )}{" "}
            <span className="text-ink-faint">Hover a moment to see why.</span>
          </p>
        ) : null}
      </div>

      <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-caption text-ink-faint" aria-label="Ribbon key">
        <li className="flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-[2px] bg-living" aria-hidden /> Core
        </li>
        <li className="flex items-center gap-1.5">
          <span className="pattern-useful h-2 w-4 rounded-[2px] bg-ember-wash text-ember ring-1 ring-inset ring-ember/40" aria-hidden /> Useful
        </li>
        <li className="flex items-center gap-1.5">
          <span className="pattern-skip h-2 w-4 rounded-[2px] bg-clay-wash text-clay ring-1 ring-inset ring-clay/30" aria-hidden /> Skip
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-1.5 rotate-45 bg-ink" aria-hidden /> Shown on screen
        </li>
      </ul>
    </div>
  );
}
