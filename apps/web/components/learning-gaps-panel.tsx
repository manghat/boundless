"use client";

import React, { useMemo } from "react";
import {
  BookOpen,
  Compass,
  ExternalLink,
  Lightbulb,
  Repeat,
  ShieldCheck,
  Target,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { LearningGapKind } from "@broadly/domain";
import { buildLearningGaps, type ResourceCandidate } from "@/lib/learning-gaps";
import type { CalibrationState } from "@/lib/calibration";
import type { ResourceFitOutput } from "@broadly/ai-tasks";

const KIND_LABEL: Record<LearningGapKind, string> = {
  prerequisite: "Prerequisite",
  coverage: "Coverage",
  transfer: "Transfer",
  evidence: "Evidence",
  "next-level": "Next level",
};

const KIND_ICON: Record<LearningGapKind, typeof BookOpen> = {
  prerequisite: BookOpen,
  coverage: Compass,
  transfer: Repeat,
  evidence: ShieldCheck,
  "next-level": Lightbulb,
};

const FRESHNESS_TONE: Record<
  "verified" | "unverified" | "stale",
  { label: string; className: string }
> = {
  verified: {
    label: "Freshness: verified",
    className: "bg-emerald-100 text-emerald-900 border-emerald-200",
  },
  unverified: {
    label: "Freshness: unverified",
    className: "bg-stone-200 text-stone-700 border-stone-300",
  },
  stale: {
    label: "Freshness: stale",
    className: "bg-amber-100 text-amber-900 border-amber-200",
  },
};

export function LearningGapsPanel({
  resourceId,
  primaryOutcomeLabel,
  fit,
  calibration,
  candidatesByGapId,
}: {
  resourceId: string;
  primaryOutcomeLabel: string;
  fit: ResourceFitOutput;
  calibration: CalibrationState;
  candidatesByGapId?: Readonly<Record<string, readonly ResourceCandidate[]>>;
}) {
  const { gaps, pockets } = useMemo(
    () =>
      buildLearningGaps({
        resourceId,
        primaryOutcomeLabel,
        fit,
        calibration,
        ...(candidatesByGapId ? { candidatesByGapId } : {}),
      }),
    [candidatesByGapId, calibration, fit, primaryOutcomeLabel, resourceId],
  );

  const pocketByGapId = useMemo(() => {
    const map = new Map<string, (typeof pockets)[number]>();
    for (const pocket of pockets) map.set(pocket.gapId, pocket);
    return map;
  }, [pockets]);

  if (gaps.length === 0) return null;

  return (
    <section className="space-y-4" aria-labelledby="learning-gaps-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 id="learning-gaps-title" className="text-lg font-semibold">
            Learning Gaps
          </h2>
          <p className="text-muted-foreground text-sm leading-6">
            Gaps measured against {primaryOutcomeLabel}, with an exploration pocket for
            each.
          </p>
        </div>
        <Badge variant="secondary" className="text-xs">
          {gaps.length} open
        </Badge>
      </div>

      <ul className="space-y-3" data-testid="learning-gaps">
        {gaps.map((gap) => {
          const Icon = KIND_ICON[gap.kind];
          const pocket = pocketByGapId.get(gap.id);
          return (
            <li
              key={gap.id}
              className="desk-panel-muted space-y-3 p-4"
              data-testid="learning-gap"
              data-gap-kind={gap.kind}
            >
              <div className="flex flex-wrap items-start gap-3">
                <span className="bg-background grid size-9 place-items-center rounded-md border border-border/70">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="text-[10px]">
                      {KIND_LABEL[gap.kind]}
                    </Badge>
                    {gap.severity && (
                      <span className="text-muted-foreground text-[10px] uppercase tracking-wide">
                        {gap.severity}
                      </span>
                    )}
                    <h3 className="text-sm font-semibold leading-5">{gap.title}</h3>
                  </div>
                  <p className="text-sm leading-6 text-foreground/90">
                    {gap.description}
                  </p>
                  <p className="text-muted-foreground text-xs leading-5">
                    <span className="font-medium text-foreground/80">
                      Why it matters:{" "}
                    </span>
                    {gap.outcomeTie}
                  </p>
                </div>
              </div>

              {pocket && (
                <div
                  className="bg-background/60 space-y-3 rounded-md border border-border/60 p-3"
                  data-testid="exploration-pocket"
                  data-pocket-for={gap.id}
                >
                  <div className="flex items-start gap-2">
                    <Target
                      className="text-muted-foreground mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <div className="space-y-0.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                        Gap-closure target
                      </p>
                      <p className="text-sm leading-6">{pocket.gapClosureTarget}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Resource criteria
                    </p>
                    <ul className="list-disc space-y-0.5 pl-5 text-sm leading-6">
                      {pocket.resourceCriteria.map((criterion) => (
                        <li key={criterion}>{criterion}</li>
                      ))}
                    </ul>
                  </div>

                  {pocket.candidates.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                        Resource candidates
                      </p>
                      <ul
                        className="space-y-2"
                        data-testid="resource-candidates"
                      >
                        {pocket.candidates.map((candidate) => (
                          <CandidateRow key={candidate.id} candidate={candidate} />
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p
                      className="text-muted-foreground text-xs leading-5"
                      data-testid="no-candidates-yet"
                    >
                      No vetted candidates yet — we won't fill this in until a source
                      with verified provenance is available.
                    </p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function CandidateRow({ candidate }: { candidate: ResourceCandidate }) {
  const freshnessTone = FRESHNESS_TONE[candidate.freshness.status];
  return (
    <li
      className="bg-background space-y-2 rounded border border-border/60 p-3"
      data-testid="resource-candidate"
    >
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-semibold">{candidate.title}</p>
        {candidate.url && (
          <a
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs underline"
            href={candidate.url}
            target="_blank"
            rel="noreferrer"
          >
            Open <ExternalLink className="size-3" aria-hidden="true" />
          </a>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <Badge
          variant="outline"
          className="border-border/70 bg-background"
          data-testid="candidate-provenance"
        >
          Source: {candidate.provenance.source} — {candidate.provenance.attribution}
        </Badge>
        <Badge
          variant="outline"
          className={freshnessTone.className}
          data-testid="candidate-freshness"
        >
          {freshnessTone.label}
          {candidate.freshness.lastVerifiedAt
            ? ` · ${candidate.freshness.lastVerifiedAt}`
            : ""}
        </Badge>
      </div>
      <p className="text-muted-foreground text-xs leading-5">
        {candidate.freshness.note}
      </p>
    </li>
  );
}
