"use client";

import React from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ResourceFitPanel } from "@/components/resource-fit-panel";
import { LearningQueuePanel } from "@/components/learning-queue-panel";
import { EvidenceDesignPanel } from "@/components/evidence-design-panel";
import { LearningGapsPanel } from "@/components/learning-gaps-panel";
import { EvidenceAssessmentPanel } from "@/components/evidence-assessment-panel";
import {
  buildAnalysisSnapshotBasis,
  formatSnapshotBasisSummary,
  getAnalysisSnapshotStaleness,
  type AnalysisSnapshotBasis,
} from "@/lib/analysis-snapshot";
import type { CalibrationState } from "@/lib/calibration";
import { buildEvidenceDesign, buildEvidenceQueueItems } from "@/lib/evidence-design";
import {
  evidenceDesignFixture,
  type BloomLevel,
  type ResourceFitOutput,
} from "@broadly/ai-tasks";

/**
 * The later-stage Resource Workbench surface: Resource Fit details plus the
 * downstream Learning Queue, evidence design, learning gaps, and evidence
 * assessment panels. This module is loaded lazily (behind Suspense) by the
 * workbench only once Resource Fit results are available, keeping the heavy
 * downstream panels out of the initial workbench bundle (#76).
 */
export type ComputedFitSectionState = {
  kind: "computed";
  outcomeId: string;
  outcomeSnapshot: { label: string; bloomLevel: string; rationale: string };
  analysisSnapshot: { basis: AnalysisSnapshotBasis };
  isFallbackStale: boolean;
  fit: ResourceFitOutput;
  calibrationSnapshot: CalibrationState;
  projectionVersion: number;
  isRefreshing?: boolean;
  refreshFailureMessage?: string;
};

export function ComputedFitSection({
  fitState,
  currentCalibration,
  currentOutcome,
  onStart,
  resourceId,
  onJumpToSegment,
}: {
  fitState: ComputedFitSectionState;
  currentCalibration: CalibrationState;
  currentOutcome: { label: string; bloomLevel: string; rationale: string };
  onStart: () => void;
  resourceId: string;
  onJumpToSegment?: (startSeconds: number) => void;
}) {
  const snapshotBasis =
    fitState.analysisSnapshot?.basis ??
    buildAnalysisSnapshotBasis({
      outcome: fitState.outcomeSnapshot,
      calibration: fitState.calibrationSnapshot,
    });
  const snapshotStaleness = getAnalysisSnapshotStaleness(snapshotBasis, {
    outcome: currentOutcome,
    calibration: currentCalibration,
  });
  const staleReasons = Array.from(
    new Set([
      ...(fitState.isFallbackStale ? (["outcome"] as const) : []),
      ...snapshotStaleness.reasons,
    ]),
  );
  const isStale = fitState.isFallbackStale || snapshotStaleness.isStale;
  const snapshotOutcomeLabel = snapshotBasis.outcome.label;
  const snapshotBloomLevel = snapshotBasis.outcome.bloomLevel as BloomLevel;
  const evidenceDesign = buildEvidenceDesign({
    primaryOutcomeLabel: snapshotOutcomeLabel,
    bloomLevel: snapshotBloomLevel,
    fit: fitState.fit,
  });
  const evidenceItems = buildEvidenceQueueItems({
    resourceId,
    design: evidenceDesign,
  });

  return (
    <div className="space-y-6">
      <AnalysisSnapshotNotice
        basis={snapshotBasis}
        isStale={isStale}
        reasons={staleReasons}
        isRefreshing={fitState.isRefreshing ?? false}
        onRefresh={onStart}
      />
      <ResourceFitPanel
        fit={fitState.fit}
        isStale={isStale}
        onRecompute={onStart}
        isRecomputing={fitState.isRefreshing ?? false}
        onJumpToSegment={onJumpToSegment}
      />
      {fitState.refreshFailureMessage && (
        <div
          role="status"
          className="rounded-md border border-destructive/50 bg-destructive/5 p-3 text-sm"
        >
          <p className="font-medium text-destructive">Refresh did not complete</p>
          <p className="mt-1 text-muted-foreground">
            Keeping the prior guidance visible. {fitState.refreshFailureMessage}
          </p>
        </div>
      )}
      <Separator />
      <LearningQueuePanel
        resourceId={resourceId}
        primaryOutcomeLabel={snapshotOutcomeLabel}
        fit={fitState.fit}
        extraItems={evidenceItems}
      />
      <Separator />
      <EvidenceDesignPanel
        design={evidenceDesign}
        primaryOutcomeLabel={snapshotOutcomeLabel}
      />
      <Separator />
      <LearningGapsPanel
        resourceId={resourceId}
        primaryOutcomeLabel={snapshotOutcomeLabel}
        fit={fitState.fit}
        calibration={fitState.calibrationSnapshot}
      />
      <Separator />
      <EvidenceAssessmentPanel
        primaryOutcomeLabel={snapshotOutcomeLabel}
        evidenceDesign={evidenceDesignFixture}
      />
    </div>
  );
}

function AnalysisSnapshotNotice({
  basis,
  isStale,
  reasons,
  isRefreshing,
  onRefresh,
}: {
  basis: AnalysisSnapshotBasis;
  isStale: boolean;
  reasons: readonly string[];
  isRefreshing: boolean;
  onRefresh: () => void;
}) {
  const uniqueReasons = Array.from(new Set(reasons));
  const reasonText =
    uniqueReasons.length > 0
      ? ` Current ${uniqueReasons.join(" and ")} differs from this snapshot.`
      : "";

  return (
    <div
      data-testid="analysis-snapshot-basis"
      className={
        isStale
          ? "rounded-md border border-chart-3/60 bg-chart-3/10 p-3 text-sm"
          : "desk-panel-muted p-3 text-sm"
      }
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="font-medium">
            {isStale ? "Earlier analysis snapshot" : "Analysis snapshot basis"}
          </p>
          <p className="text-muted-foreground leading-6">
            {formatSnapshotBasisSummary(basis)}
            {reasonText}
          </p>
        </div>
        {isStale && (
          <Button
            size="sm"
            variant="outline"
            className="h-8 gap-2"
            onClick={onRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            {isRefreshing ? "Refreshing…" : "Refresh this resource"}
          </Button>
        )}
      </div>
    </div>
  );
}
