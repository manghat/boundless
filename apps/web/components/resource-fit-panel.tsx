"use client";

import React, { useState } from "react";
import { Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { ResourceFitOutput } from "@broadly/ai-tasks";

export function formatTimestamp(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export const VERDICT_LABEL: Record<ResourceFitOutput["wholeResourceFit"]["verdict"], string> = {
  high: "High fit",
  partial: "Partial fit",
  low: "Low fit",
};

function VerdictBadge({
  verdict,
}: {
  verdict: ResourceFitOutput["wholeResourceFit"]["verdict"];
}) {
  const className =
    verdict === "high"
      ? "bg-emerald-100 text-emerald-900 border-emerald-200"
      : verdict === "partial"
        ? "bg-amber-100 text-amber-900 border-amber-200"
        : "bg-stone-200 text-stone-700 border-stone-300";
  return (
    <Badge variant="outline" className={`px-2 py-1 text-xs font-semibold ${className}`}>
      {VERDICT_LABEL[verdict]}
    </Badge>
  );
}

function ConfidenceChip({ confidence }: { confidence: "low" | "medium" | "high" }) {
  return (
    <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
      Confidence: {confidence}
    </span>
  );
}

function SeverityDot({ severity }: { severity: "minor" | "moderate" | "significant" }) {
  const color =
    severity === "significant"
      ? "bg-orange-500"
      : severity === "moderate"
        ? "bg-amber-400"
        : "bg-muted-foreground/50";
  return (
    <span
      aria-label={`${severity} gap`}
      className={`inline-block size-2 rounded-full ${color}`}
    />
  );
}

export function ResourceFitPanel({
  fit,
  isStale,
  onRecompute,
  isRecomputing,
  onJumpToSegment,
}: {
  fit: ResourceFitOutput;
  isStale: boolean;
  onRecompute: () => void;
  isRecomputing: boolean;
  /** When provided, recommended and partial segments render a jump-to-segment
   * action that seeks the embedded player to the segment start. */
  onJumpToSegment?: (startSeconds: number) => void;
}) {
  const { wholeResourceFit } = fit;

  return (
    <section className="space-y-4" aria-labelledby="resource-fit-title">
      {isStale && (
        <div
          role="status"
          aria-live="polite"
          data-testid="resource-fit-stale"
          className="rounded-md border border-chart-3/60 bg-chart-3/10 p-3 text-sm text-foreground"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="leading-snug">
              This fit was generated from earlier outcome or calibration context.
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={onRecompute}
              disabled={isRecomputing}
              className="h-7"
            >
              {isRecomputing ? "Refreshing…" : "Refresh this resource"}
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-2" data-testid="resource-fit-verdict">
        <div className="flex items-center gap-2">
          <h2 id="resource-fit-title" className="text-lg font-semibold">
            Resource Fit
          </h2>
          <VerdictBadge verdict={wholeResourceFit.verdict} />
          <ConfidenceChip confidence={wholeResourceFit.confidence} />
        </div>
        <p className="text-sm leading-relaxed text-foreground/90">
          {wholeResourceFit.rationale}
        </p>
        {wholeResourceFit.salvageNote && (
          <div
            data-testid="resource-fit-salvage"
            className="rounded-md border border-chart-3/50 bg-chart-3/10 p-3 text-sm text-foreground"
          >
            <p className="font-medium">What you can still salvage</p>
            <p className="mt-1 leading-snug">{wholeResourceFit.salvageNote}</p>
          </div>
        )}
      </div>

      <ResourceSegmentList fit={fit} onJumpToSegment={onJumpToSegment} />
    </section>
  );
}

export function ResourceSegmentList({
  fit,
  onJumpToSegment,
}: {
  fit: ResourceFitOutput;
  /** When provided, recommended and partial segments render a jump-to-segment
   * action that seeks the embedded player to the segment start. */
  onJumpToSegment?: (startSeconds: number) => void;
}) {
  const [skipExpanded, setSkipExpanded] = useState(false);
  const { segments, topRecommendedSegmentIndexes, coverageGaps } = fit;
  const recommended = topRecommendedSegmentIndexes
    .map((i) => ({ seg: segments[i], idx: i }))
    .filter((x): x is { seg: NonNullable<typeof x.seg>; idx: number } => Boolean(x.seg));
  const partial = segments.filter((s) => s.fit === "partial");
  const skipped = segments.filter((s) => s.fit === "skip");

  return (
    <>
      {recommended.length > 0 && (
        <>
          <Separator />
          <div className="space-y-3" data-testid="resource-fit-recommended">
            <h3 className="desk-kicker">
              Recommended segments
            </h3>
            <ul className="space-y-2">
              {recommended.map(({ seg, idx }) => (
                <li
                  key={idx}
                  className="desk-panel-muted p-3"
                  data-testid="recommended-segment"
                  data-segment-start={seg.startSeconds}
                  data-segment-fit="high"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-muted-foreground">
                      {formatTimestamp(seg.startSeconds)}–{formatTimestamp(seg.endSeconds)}
                    </span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="border-emerald-200 bg-emerald-100 text-emerald-900 text-[10px]">
                        High fit
                      </Badge>
                      <ConfidenceChip confidence={seg.confidence} />
                    </div>
                  </div>
                  <p className="mt-1 text-sm font-medium">{seg.summary}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground/80">
                      Tied to your outcome:
                    </span>{" "}
                    {seg.tieToOutcome}
                  </p>
                  {onJumpToSegment && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="mt-2 h-7 gap-1.5 text-xs"
                      onClick={() => onJumpToSegment(seg.startSeconds)}
                      data-testid="jump-to-segment"
                      aria-label={`Jump to segment at ${formatTimestamp(seg.startSeconds)}`}
                    >
                      <Play className="size-3" aria-hidden="true" />
                      Jump to {formatTimestamp(seg.startSeconds)}
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {partial.length > 0 && (
        <>
          <Separator />
          <div className="space-y-3" data-testid="resource-fit-partial">
            <h3 className="desk-kicker">Watch with caveats</h3>
            <ul className="space-y-2">
              {partial.map((seg, i) => (
                <li
                  key={i}
                  className="rounded-md border border-amber-200 bg-amber-50/60 p-3"
                  data-testid="partial-segment"
                  data-segment-start={seg.startSeconds}
                  data-segment-fit="partial"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-muted-foreground">
                      {formatTimestamp(seg.startSeconds)}–{formatTimestamp(seg.endSeconds)}
                    </span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="border-amber-200 bg-amber-100 text-amber-900 text-[10px]">
                        Partial fit
                      </Badge>
                      <ConfidenceChip confidence={seg.confidence} />
                    </div>
                  </div>
                  <p className="mt-1 text-sm font-medium">{seg.summary}</p>
                  {seg.watchNote && (
                    <p className="mt-1 text-xs text-foreground/80" data-testid="partial-segment-caveat">
                      <span className="font-medium">What to take away:</span>{" "}
                      {seg.watchNote}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground/80">
                      Tied to your outcome:
                    </span>{" "}
                    {seg.tieToOutcome}
                  </p>
                  {onJumpToSegment && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="mt-2 h-7 gap-1.5 text-xs"
                      onClick={() => onJumpToSegment(seg.startSeconds)}
                      data-testid="jump-to-segment"
                      aria-label={`Jump to segment at ${formatTimestamp(seg.startSeconds)}`}
                    >
                      <Play className="size-3" aria-hidden="true" />
                      Jump to {formatTimestamp(seg.startSeconds)}
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {skipped.length > 0 && (
        <>
          <Separator />
          <div className="space-y-2" data-testid="resource-fit-skip">
            <button
              type="button"
              onClick={() => setSkipExpanded((v) => !v)}
              className="flex w-full items-center justify-between text-sm font-medium text-foreground/90 hover:text-foreground"
              aria-expanded={skipExpanded}
              aria-controls="resource-fit-skip-list"
            >
              <span>
                {skipped.length} segment{skipped.length === 1 ? "" : "s"} you can skip
              </span>
              <span aria-hidden="true" className="text-muted-foreground">
                {skipExpanded ? "−" : "+"}
              </span>
            </button>
            {skipExpanded && (
              <ul id="resource-fit-skip-list" className="space-y-2">
                {skipped.map((seg, i) => (
                  <li
                    key={i}
                    className="rounded-md border border-dashed border-border/70 bg-muted/30 p-3"
                  >
                    <div className="font-mono text-xs text-muted-foreground">
                      {formatTimestamp(seg.startSeconds)}–{formatTimestamp(seg.endSeconds)}
                    </div>
                    <p className="mt-1 text-sm">{seg.summary}</p>
                    {seg.skipReason && (
                      <p className="mt-1 text-xs text-muted-foreground">{seg.skipReason}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      {coverageGaps.length > 0 && (
        <>
          <Separator />
          <div className="space-y-2" data-testid="resource-fit-gaps">
            <h3 className="desk-kicker">
              After this resource, you&apos;ll still need to learn
            </h3>
            <ul className="space-y-1.5">
              {coverageGaps.map((gap, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="pt-1.5">
                    <SeverityDot severity={gap.severity} />
                  </span>
                  <span>{gap.description}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </>
  );
}
