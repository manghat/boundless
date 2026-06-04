"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Compass, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { OutcomeSelectionPanel } from "@/components/outcome-selection-panel";
import { LearnerCalibration } from "@/components/learner-calibration";
import {
  formatTimestamp,
  ResourceSegmentList,
  VERDICT_LABEL,
} from "@/components/resource-fit-panel";
import { LearningQueuePanel } from "@/components/learning-queue-panel";
import {
  EmbeddedYouTubePlayer,
  ResourcePlaybackUnavailable,
  type YouTubePlayerHandle,
} from "@/components/embedded-youtube-player";
import { EvidenceDesignPanel } from "@/components/evidence-design-panel";
import { LearningGapsPanel } from "@/components/learning-gaps-panel";
import { EvidenceAssessmentPanel } from "@/components/evidence-assessment-panel";
import {
  FirstOpenedResourceLayout,
  FitReadyResourceLayout,
  type ResourceSummary,
} from "@/components/resource-watch-plan-layout";
import { EMPTY_CALIBRATION, isCalibrationComplete, type CalibrationState } from "@/lib/calibration";
import {
  buildAnalysisSnapshotBasis,
  formatSnapshotBasisSummary,
  getAnalysisSnapshotStaleness,
  type AnalysisSnapshotBasis,
} from "@/lib/analysis-snapshot";
import {
  applyProjectionUpdateVersion,
  subscribeToProjectionUpdates,
} from "@/lib/projection-updates";
import { demoOutcomeCandidateGeneration } from "@/lib/demo-outcome-candidates";
import { buildEvidenceDesign, buildEvidenceQueueItems } from "@/lib/evidence-design";
import type { IngestedResource } from "@/lib/ingest";

function outcomeCandidatesProjectionKey(resourceId: string): string {
  return `outcome-candidates:${resourceId}`;
}

function resourceFitProjectionKey(resourceId: string, outcomeId: string): string {
  return `resource-fit:${resourceId}:${outcomeId}`;
}

import {
  buildOutcomeSelectionModel,
  buildOutcomeSelectionState,
  saveSecondaryOutcomes,
  selectPrimaryOutcome,
  type OutcomeSelectionCandidate,
  type OutcomeSelectionModel,
  type OutcomeSelectionState,
} from "@/lib/outcome-selection";
import { deriveOutcomeId } from "@/lib/resource-fit/outcome-id";
import type {
  BloomLevel,
  OutcomeCandidateGenerationOutput,
  ResourceFitOutput,
} from "@broadly/ai-tasks";

function formatDuration(seconds: number | null): string {
  if (seconds === null) return "Unknown duration";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  const s = seconds % 60;
  return s === 0 ? `${m}m` : `${m}m ${s}s`;
}

function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

type CandidatesResponse =
  | { ok: true; status: "missing" }
  | {
      ok: true;
      status: "pending" | "generated" | "failed";
      projectionVersion: number;
      candidates: OutcomeCandidateGenerationOutput | null;
      failureMessage: string | null;
      generatedAt: string | null;
      updatedAt: string;
    }
  | { ok: false; kind: string };

type ResourceFitProjectionResponse =
  | { ok: true; status: "missing" }
  | {
      ok: true;
      status: "pending" | "computed" | "failed";
      outcomeId: string;
      isFallbackStale: boolean;
      projectionVersion: number;
      outcome: { label: string; bloomLevel: string; rationale: string };
      calibrationSnapshot: CalibrationState;
      analysisSnapshot: { basis: AnalysisSnapshotBasis };
      fitOutput: ResourceFitOutput | null;
      failureMessage: string | null;
    }
  | { ok: false; kind: string; message?: string };

export interface ResourceWorkbenchProps {
  resource: IngestedResource;
  resourceId: string;
  resumed: boolean;
  /** Optional back-link target. When omitted, the back link is hidden. */
  onReset?: () => void;
  /** Fired when outcome selection succeeds and the opened-outcome id is known.
   * The owning page can use this to route the learner to
   * /outcomes/[openedOutcomeId]/resources/[resourceId]. */
  onOpenedOutcomeKnown?: (openedOutcomeId: string) => void;
  /** Set to true on the outcome route itself so the workbench won't try to
   * re-redirect into a route it's already at. */
  suppressOpenedNavigation?: boolean;
}

export function ResourceWorkbench({
  resource,
  resourceId,
  resumed,
  onReset,
  onOpenedOutcomeKnown,
  suppressOpenedNavigation = false,
}: ResourceWorkbenchProps) {
  const { metadata, transcriptAvailable, provenance, freshness } = resource;
  const playerRef = useRef<YouTubePlayerHandle>(null);
  const videoId = metadata.videoId.trim();
  const canPlayVideo = provenance.source === "youtube" && videoId.length > 0;
  const seekToSegment = useMemo<((s: number) => void) | undefined>(() => {
    if (!canPlayVideo) return undefined;
    return (seconds: number) => playerRef.current?.seekTo(seconds);
  }, [canPlayVideo]);

  const [candidatesState, setCandidatesState] = useState<
    | { kind: "loading" }
    | { kind: "pending" }
    | { kind: "generated"; data: OutcomeCandidateGenerationOutput; projectionVersion: number }
    | { kind: "failed"; message: string; data: OutcomeCandidateGenerationOutput | null }
  >({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let attempts = 0;
    const maxAttempts = 60;

    async function poll() {
      if (cancelled) return;
      attempts += 1;
      try {
        const res = await fetch(`/api/outcome-candidates/${encodeURIComponent(resourceId)}`);
        const data = (await res.json()) as CandidatesResponse;

        if (cancelled) return;

        if (!data.ok) {
          setCandidatesState({ kind: "failed", message: data.kind, data: null });
          return;
        }

        if (data.status === "missing") {
          if (attempts < maxAttempts) {
            timer = setTimeout(poll, 2000);
          } else {
            setCandidatesState({
              kind: "failed",
              message: "Outcome generation did not start within the expected time.",
              data: null,
            });
          }
          return;
        }

        projectionVersionsRef.current.set(
          outcomeCandidatesProjectionKey(resourceId),
          data.projectionVersion,
        );

        if (data.status === "generated" && data.candidates) {
          setCandidatesState({
            kind: "generated",
            data: data.candidates,
            projectionVersion: data.projectionVersion,
          });
          return;
        }

        if (data.status === "failed") {
          setCandidatesState({
            kind: "failed",
            message: data.failureMessage ?? "Outcome generation failed.",
            data: data.candidates,
          });
          return;
        }

        if (attempts < maxAttempts) {
          setCandidatesState({ kind: "pending" });
          timer = setTimeout(poll, 2000);
        } else {
          setCandidatesState({
            kind: "failed",
            message: "Outcome generation is taking longer than expected. Check the worker logs.",
            data: null,
          });
        }
      } catch {
        if (!cancelled && attempts < maxAttempts) {
          timer = setTimeout(poll, 4000);
        }
      }
    }

    const subscription = subscribeToProjectionUpdates({
      url: `/api/projection-updates/stream?resourceId=${encodeURIComponent(resourceId)}`,
      onUpdate(update) {
        if (update.projection !== "outcome-candidates") return;
        if (update.resourceId !== resourceId) return;
        if (applyProjectionUpdateVersion(projectionVersionsRef.current, update)) {
          void poll();
        }
      },
      onUnavailable() {},
    });

    poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      subscription.close();
    };
  }, [resourceId]);

  const activeCandidates: OutcomeCandidateGenerationOutput =
    candidatesState.kind === "generated"
      ? candidatesState.data
      : candidatesState.kind === "failed" && candidatesState.data
        ? candidatesState.data
        : demoOutcomeCandidateGeneration;

  const outcomeModel = useMemo(() => buildOutcomeSelectionModel(activeCandidates), [activeCandidates]);

  const [outcomeSelection, setOutcomeSelection] = useState(() =>
    buildOutcomeSelectionState(outcomeModel)
  );
  const [refinedPrimaryLabel, setRefinedPrimaryLabel] = useState("");
  const [calibration, setCalibration] = useState<CalibrationState>(EMPTY_CALIBRATION);
  const projectionVersionsRef = useRef(new Map<string, number>());

  const [hydratedIntent, setHydratedIntent] = useState<
    | null
    | {
        outcome: { candidateId: string; refinedLabel: string | null } | null;
        secondaryCandidateIds: string[];
        calibration: CalibrationState | null;
      }
  >(null);
  const autoResumedFitRef = useRef(false);
  const calibrationWriteKeyRef = useRef<string | null>(null);
  const openedOutcomeNotifiedRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    autoResumedFitRef.current = false;
    calibrationWriteKeyRef.current = null;
    openedOutcomeNotifiedRef.current = null;
    setHydratedIntent(null);
    fetch(`/api/learner-intent/${encodeURIComponent(resourceId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data?.ok && data.status === "found" && data.projection) {
          const p = data.projection;
          setHydratedIntent({
            outcome: p.outcome
              ? {
                  candidateId: p.outcome.outcomeId,
                  refinedLabel: p.outcome.refinedLabel ?? null,
                }
              : null,
            secondaryCandidateIds: Array.isArray(p.secondaryOutcomeIds)
              ? (p.secondaryOutcomeIds as string[])
              : [],
            calibration: p.calibration
              ? {
                  familiarity: p.calibration.familiarity,
                  intendedUse: p.calibration.intendedUse,
                  preferredPath: p.calibration.preferredPath,
                  priorApplication: p.calibration.priorApplication,
                }
              : null,
          });
          if (p.calibration) {
            calibrationWriteKeyRef.current = JSON.stringify({
              familiarity: p.calibration.familiarity,
              intendedUse: p.calibration.intendedUse,
              preferredPath: p.calibration.preferredPath,
              priorApplication: p.calibration.priorApplication,
            });
          }
          if (!suppressOpenedNavigation && onOpenedOutcomeKnown) {
            const openedOutcomeId: unknown = data.opened?.openedOutcomeId;
            const attachedResourceId: unknown = data.attachment?.resourceId;
            if (
              typeof openedOutcomeId === "string" &&
              attachedResourceId === resourceId &&
              openedOutcomeNotifiedRef.current !== openedOutcomeId
            ) {
              openedOutcomeNotifiedRef.current = openedOutcomeId;
              onOpenedOutcomeKnown(openedOutcomeId);
            }
          }
        } else {
          setHydratedIntent({ outcome: null, secondaryCandidateIds: [], calibration: null });
        }
      })
      .catch(() => {
        if (!cancelled)
          setHydratedIntent({ outcome: null, secondaryCandidateIds: [], calibration: null });
      });
    return () => {
      cancelled = true;
    };
  }, [resourceId]);

  useEffect(() => {
    if (hydratedIntent?.calibration) {
      setCalibration(hydratedIntent.calibration);
    }
  }, [hydratedIntent]);

  type FitState =
    | { kind: "idle" }
    | { kind: "starting" }
    | { kind: "pending"; outcomeId: string; previousComputed?: ComputedFitState }
    | ComputedFitState
    | { kind: "failed"; message: string };
  type ComputedFitState = {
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
  const [fitState, setFitState] = useState<FitState>({ kind: "idle" });

  const primaryOutcome = outcomeSelection.primaryOutcome;
  const calibrationComplete = isCalibrationComplete(calibration);

  useEffect(() => {
    setFitState({ kind: "idle" });
  }, [resourceId]);

  async function startFit() {
    if (!primaryOutcome || !calibrationComplete) return;
    const previousComputed = fitState.kind === "computed" ? fitState : undefined;
    const primaryCandidate = outcomeSelection.candidates.find(
      (c) => c.id === primaryOutcome.candidateId,
    );
    const rationale = primaryCandidate?.rationale ?? "";
    setFitState(
      previousComputed
        ? { ...previousComputed, isRefreshing: true, refreshFailureMessage: undefined }
        : { kind: "starting" },
    );
    try {
      const body = {
        resourceId,
        outcome: {
          label: primaryOutcome.label,
          bloomLevel: primaryOutcome.bloomLevel,
          rationale,
        },
        calibration,
      };
      const res = await fetch("/api/resource-fit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as
        | { ok: true; status: "pending" | "computed" | "failed"; outcomeId: string; projectionVersion: number; cacheHit: boolean }
        | { ok: false; kind: string; message: string };
      if (!data.ok) {
        setFitState(
          previousComputed
            ? {
                ...previousComputed,
                isRefreshing: false,
                refreshFailureMessage: data.message,
              }
            : { kind: "failed", message: data.message },
        );
        return;
      }
      setFitState({ kind: "pending", outcomeId: data.outcomeId, previousComputed });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Network error";
      setFitState(
        previousComputed
          ? { ...previousComputed, isRefreshing: false, refreshFailureMessage: message }
          : { kind: "failed", message },
      );
    }
  }

  useEffect(() => {
    if (fitState.kind !== "pending") return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let attempts = 0;
    const maxAttempts = 60;
    const outcomeId = fitState.outcomeId;
    const previousComputed = fitState.previousComputed;

    async function poll() {
      if (cancelled) return;
      attempts += 1;
      try {
        const res = await fetch(
          `/api/resource-fit/${encodeURIComponent(resourceId)}?outcomeId=${encodeURIComponent(outcomeId)}`,
        );
        const data = (await res.json()) as ResourceFitProjectionResponse;
        if (cancelled) return;

        if (!data.ok) {
          const message = data.message ?? data.kind;
          setFitState(
            previousComputed
              ? { ...previousComputed, isRefreshing: false, refreshFailureMessage: message }
              : { kind: "failed", message },
          );
          return;
        }
        if (data.status !== "missing") {
          projectionVersionsRef.current.set(
            resourceFitProjectionKey(resourceId, data.outcomeId),
            data.projectionVersion,
          );
        }
        if (data.status === "computed" && data.fitOutput) {
          setFitState({
            kind: "computed",
            outcomeId: data.outcomeId,
            outcomeSnapshot: data.outcome,
            analysisSnapshot: data.analysisSnapshot,
            isFallbackStale: data.isFallbackStale,
            fit: data.fitOutput,
            calibrationSnapshot: data.calibrationSnapshot,
            projectionVersion: data.projectionVersion,
          });
          return;
        }
        if (data.status === "failed") {
          const message = data.failureMessage ?? "Fit computation failed.";
          setFitState(
            previousComputed
              ? { ...previousComputed, isRefreshing: false, refreshFailureMessage: message }
              : { kind: "failed", message },
          );
          return;
        }
        if (attempts < maxAttempts) {
          timer = setTimeout(poll, 2000);
        } else {
          const message = "Fit computation is taking longer than expected.";
          setFitState(
            previousComputed
              ? { ...previousComputed, isRefreshing: false, refreshFailureMessage: message }
              : { kind: "failed", message },
          );
        }
      } catch {
        if (!cancelled && attempts < maxAttempts) {
          timer = setTimeout(poll, 4000);
        }
      }
    }

    const subscription = subscribeToProjectionUpdates({
      url: `/api/projection-updates/stream?resourceId=${encodeURIComponent(resourceId)}&outcomeId=${encodeURIComponent(outcomeId)}`,
      onUpdate(update) {
        if (update.projection !== "resource-fit") return;
        if (update.resourceId !== resourceId || update.outcomeId !== outcomeId) return;
        if (applyProjectionUpdateVersion(projectionVersionsRef.current, update)) {
          void poll();
        }
      },
      onUnavailable() {},
    });

    poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      subscription.close();
    };
  }, [fitState.kind === "pending" ? fitState.outcomeId : null, resourceId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const baseState = buildOutcomeSelectionState(outcomeModel);
    const persistedCandidateId = hydratedIntent?.outcome?.candidateId;
    if (persistedCandidateId) {
      const match = baseState.candidates.find((c) => c.id === persistedCandidateId);
      if (match) {
        const refined = hydratedIntent?.outcome?.refinedLabel ?? "";
        const validSecondaryIds = (hydratedIntent?.secondaryCandidateIds ?? []).filter(
          (id) =>
            id !== match.id && baseState.candidates.some((c) => c.id === id),
        );
        const next = selectPrimaryOutcome(baseState, match.id, validSecondaryIds, {
          refinedLabel: refined,
        });
        setOutcomeSelection(next);
        setRefinedPrimaryLabel(next.primaryOutcome?.label ?? "");
        return;
      }
    }
    setOutcomeSelection(baseState);
    setRefinedPrimaryLabel("");
  }, [outcomeModel, hydratedIntent]);

  function persistOutcomeSelection(
    candidateId: string,
    refinedLabel: string,
    secondaryIds: string[],
  ) {
    const candidate = outcomeSelection.candidates.find((c) => c.id === candidateId);
    if (!candidate) return;
    const trimmedRefined = refinedLabel.trim();
    fetch("/api/learner-intent/outcome", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resourceId,
        outcomeId: candidate.id,
        label: trimmedRefined || candidate.label,
        bloomLevel: candidate.bloomLevel,
        rationale: candidate.rationale,
        refinedLabel: trimmedRefined ? trimmedRefined : null,
        secondaryOutcomeIds: secondaryIds,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (suppressOpenedNavigation) return;
        if (!onOpenedOutcomeKnown) return;
        const openedId: unknown = data?.opened?.openedOutcomeId;
        if (typeof openedId !== "string") return;
        if (openedOutcomeNotifiedRef.current === openedId) return;
        openedOutcomeNotifiedRef.current = openedId;
        onOpenedOutcomeKnown(openedId);
      })
      .catch(() => {});
  }

  function handleSelectPrimary(candidateId: string) {
    const secondaryIds = outcomeSelection.secondaryOutcomes.map((outcome) => outcome.candidateId);
    const nextSelection = selectPrimaryOutcome(outcomeSelection, candidateId, secondaryIds);
    setOutcomeSelection(nextSelection);
    setRefinedPrimaryLabel(nextSelection.primaryOutcome?.label ?? "");
    persistOutcomeSelection(
      candidateId,
      "",
      nextSelection.secondaryOutcomes.map((o) => o.candidateId),
    );
  }

  function handleToggleSecondary(candidateId: string) {
    const currentIds = outcomeSelection.secondaryOutcomes.map((outcome) => outcome.candidateId);
    const nextIds = currentIds.includes(candidateId)
      ? currentIds.filter((id) => id !== candidateId)
      : [...currentIds, candidateId];

    const nextSelection = saveSecondaryOutcomes(outcomeSelection, nextIds);
    setOutcomeSelection(nextSelection);
    if (nextSelection.primaryOutcome) {
      persistOutcomeSelection(
        nextSelection.primaryOutcome.candidateId,
        refinedPrimaryLabel,
        nextSelection.secondaryOutcomes.map((o) => o.candidateId),
      );
    }
  }

  function handleRefinedLabelChange(label: string) {
    setRefinedPrimaryLabel(label);
    if (!outcomeSelection.primaryOutcome) return;

    const secondaryIds = outcomeSelection.secondaryOutcomes.map((outcome) => outcome.candidateId);
    setOutcomeSelection(
      selectPrimaryOutcome(outcomeSelection, outcomeSelection.primaryOutcome.candidateId, secondaryIds, {
        refinedLabel: label,
      })
    );
    persistOutcomeSelection(
      outcomeSelection.primaryOutcome.candidateId,
      label,
      secondaryIds,
    );
  }

  useEffect(() => {
    if (!hydratedIntent) return;
    if (!isCalibrationComplete(calibration)) return;
    const key = JSON.stringify(calibration);
    if (calibrationWriteKeyRef.current === key) return;
    calibrationWriteKeyRef.current = key;
    fetch("/api/learner-intent/calibration", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resourceId, ...calibration }),
    }).catch(() => {});
  }, [calibration, hydratedIntent, resourceId]);

  useEffect(() => {
    if (autoResumedFitRef.current) return;
    if (!hydratedIntent) return;
    if (!primaryOutcome || !calibrationComplete) return;
    if (fitState.kind !== "idle") return;
    autoResumedFitRef.current = true;
    const outcomeId = deriveOutcomeId(primaryOutcome.label, primaryOutcome.bloomLevel);
    fetch(
      `/api/resource-fit/${encodeURIComponent(resourceId)}?outcomeId=${encodeURIComponent(outcomeId)}&allowStaleFallback=true`,
    )
      .then((r) => r.json())
      .then((data: ResourceFitProjectionResponse) => {
        if (!data?.ok || data.status === "missing") return;
        projectionVersionsRef.current.set(
          resourceFitProjectionKey(resourceId, data.outcomeId),
          data.projectionVersion,
        );
        if (data.status === "computed" && data.fitOutput) {
          setFitState({
            kind: "computed",
            outcomeId: data.outcomeId,
            outcomeSnapshot: data.outcome,
            analysisSnapshot: data.analysisSnapshot,
            isFallbackStale: data.isFallbackStale,
            fit: data.fitOutput,
            calibrationSnapshot: data.calibrationSnapshot,
            projectionVersion: data.projectionVersion,
          });
        } else if (data.status === "pending") {
          setFitState({ kind: "pending", outcomeId });
        }
      })
      .catch(() => {});
  }, [hydratedIntent, primaryOutcome, calibrationComplete, fitState.kind, resourceId]);

  const resourceSummary: ResourceSummary = {
    title: metadata.title,
    channelName: metadata.channelName,
    durationLabel: formatDuration(metadata.durationSeconds),
    publishedLabel: metadata.publishedAt ? formatDate(metadata.publishedAt) : "Unknown publish date",
    transcriptAvailable,
    fetchedAtLabel: new Date(provenance.fetchedAt).toLocaleTimeString(),
    metadataSourceLabel:
      provenance.metadataSource === "youtube-data-api" ? "YouTube API" : "oEmbed",
    stale: freshness.isStale,
    resumed,
  };

  const player = canPlayVideo ? (
    <EmbeddedYouTubePlayer
      ref={playerRef}
      videoId={videoId}
      title={metadata.title}
    />
  ) : (
    <ResourcePlaybackUnavailable
      reason={
        provenance.source !== "youtube"
          ? "This resource type doesn't have an embedded player yet. The Recommended Segments below still apply."
          : "We couldn't load the video id for this resource. The Recommended Segments below still apply."
      }
    />
  );

  const fullOutcomeSelectionPanel = (
    <OutcomeSelectionPanel
      model={outcomeModel}
      selection={outcomeSelection}
      refinedLabel={refinedPrimaryLabel}
      onSelectPrimary={handleSelectPrimary}
      onToggleSecondary={handleToggleSecondary}
      onRefinedLabelChange={handleRefinedLabelChange}
    />
  );

  const outcomeSelectionView = (
    <FirstOpenedOutcomePreview
      model={outcomeModel}
      selection={outcomeSelection}
      refinedLabel={refinedPrimaryLabel}
      onSelectPrimary={handleSelectPrimary}
      onToggleSecondary={handleToggleSecondary}
      onRefinedLabelChange={handleRefinedLabelChange}
      fullOutcomeSelection={fullOutcomeSelectionPanel}
    />
  );

  const calibrationView = primaryOutcome ? (
    <LearnerCalibration
      state={calibration}
      onChange={setCalibration}
      primaryOutcomeLabel={primaryOutcome.label}
    />
  ) : (
    <p className="text-muted-foreground text-sm leading-relaxed">
      Choose an outcome first, then tune this plan to your familiarity and intended use.
    </p>
  );

  const currentOutcome = primaryOutcome
    ? {
        label: primaryOutcome.label,
        bloomLevel: primaryOutcome.bloomLevel,
        rationale:
          outcomeSelection.candidates.find(
            (c) => c.id === primaryOutcome.candidateId,
          )?.rationale ?? "",
      }
    : null;

  const visibleComputedFit: ComputedFitSectionState | null =
    fitState.kind === "computed"
      ? fitState
      : fitState.kind === "pending" && fitState.previousComputed
        ? { ...fitState.previousComputed, isRefreshing: true }
        : null;

  if (visibleComputedFit && currentOutcome) {
    return (
      <ComputedFitWatchPlan
        fitState={visibleComputedFit}
        currentCalibration={calibration}
        currentOutcome={currentOutcome}
        onStart={startFit}
        resourceId={resourceId}
        onJumpToSegment={seekToSegment}
        resource={resourceSummary}
        player={player}
        onImportAnother={onReset}
      />
    );
  }

  const fitControl =
    primaryOutcome && calibrationComplete ? (
      <FitSection
        fitState={fitState}
        currentCalibration={calibration}
        currentOutcome={currentOutcome ?? {
          label: primaryOutcome.label,
          bloomLevel: primaryOutcome.bloomLevel,
          rationale: "",
        }}
        onStart={startFit}
        resourceId={resourceId}
        onJumpToSegment={seekToSegment}
      />
    ) : null;

  return (
    <FirstOpenedResourceLayout
      resource={resourceSummary}
      player={player}
      candidatesStatus={<CandidatesStatus state={candidatesState} />}
      outcomeSelection={outcomeSelectionView}
      calibration={calibrationView}
      fitControl={fitControl}
      onImportAnother={onReset}
    />
  );
}

function CandidatesStatus({
  state,
}: {
  state:
    | { kind: "loading" }
    | { kind: "pending" }
    | { kind: "generated"; data: OutcomeCandidateGenerationOutput; projectionVersion: number }
    | { kind: "failed"; message: string; data: OutcomeCandidateGenerationOutput | null };
}) {
  if (state.kind === "generated") {
    return (
      <div
        aria-live="polite"
        data-testid="candidates-status-generated"
        className="desk-panel-muted flex items-center gap-2 p-3 text-xs"
      >
        <Badge variant="secondary" className="text-[10px]">
          Generated
        </Badge>
        <span className="text-muted-foreground">
          Outcomes tailored to this resource · projection v{state.projectionVersion}
        </span>
      </div>
    );
  }

  if (state.kind === "failed") {
    return (
      <div
        aria-live="polite"
        data-testid="candidates-status-failed"
        className="rounded-md border border-destructive/60 bg-destructive/5 p-3 text-xs"
      >
        <p className="text-destructive font-medium">Outcome generation hit a snag</p>
        <p className="text-muted-foreground mt-1">
          {state.data
            ? "Showing the last set we generated for this resource. Try again later for a refreshed list."
            : "Showing placeholder outcomes while we retry generation in the background."}
        </p>
        <p className="text-muted-foreground/70 mt-1 truncate">{state.message}</p>
      </div>
    );
  }

  return (
    <div
      aria-live="polite"
      data-testid="candidates-status-pending"
      className="desk-panel-muted flex items-center gap-2 p-3 text-xs"
    >
      <span className="bg-primary inline-block size-2 animate-pulse rounded-full" />
      <span className="text-muted-foreground">
        Generating outcome candidates from this resource… (placeholders shown below)
      </span>
    </div>
  );
}

const CANDIDATE_STATUS_LABEL: Record<OutcomeSelectionCandidate["status"], string> = {
  supported: "Supported",
  partial: "Partial",
  extension: "Extension",
};

const CANDIDATE_STATUS_RANK: Record<OutcomeSelectionCandidate["status"], number> = {
  supported: 0,
  partial: 1,
  extension: 2,
};

export function selectFirstOpenedPreviewCandidates(
  model: OutcomeSelectionModel,
  limit = 3,
): OutcomeSelectionCandidate[] {
  return model.groups
    .flatMap((group) => group.candidates)
    .map((candidate, index) => ({ candidate, index }))
    .sort(
      (a, b) =>
        CANDIDATE_STATUS_RANK[a.candidate.status] -
          CANDIDATE_STATUS_RANK[b.candidate.status] ||
        a.index - b.index,
    )
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

function FirstOpenedOutcomePreview({
  model,
  selection,
  refinedLabel,
  onSelectPrimary,
  onToggleSecondary,
  onRefinedLabelChange,
  fullOutcomeSelection,
}: {
  model: OutcomeSelectionModel;
  selection: OutcomeSelectionState;
  refinedLabel: string;
  onSelectPrimary: (candidateId: string) => void;
  onToggleSecondary: (candidateId: string) => void;
  onRefinedLabelChange: (label: string) => void;
  fullOutcomeSelection: React.ReactNode;
}) {
  const previewCandidates = selectFirstOpenedPreviewCandidates(model);
  const primaryCandidateId = selection.primaryOutcome?.candidateId ?? null;
  const secondaryCandidateIds = new Set(
    selection.secondaryOutcomes.map((outcome) => outcome.candidateId),
  );

  return (
    <section className="space-y-4" aria-labelledby="first-opened-candidate-preview">
      <div className="space-y-1">
        <h3 id="first-opened-candidate-preview" className="text-base font-semibold">
          Strongest candidates
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Start with the best-supported outcomes, or compare the full candidate set.
        </p>
      </div>

      <div className="space-y-2">
        {previewCandidates.map((candidate) => {
          const isPrimary = primaryCandidateId === candidate.id;
          const isSecondary = secondaryCandidateIds.has(candidate.id);

          return (
            <article
              key={candidate.id}
              className={
                isPrimary
                  ? "relative rounded-lg border-2 border-primary bg-primary/5 p-3 shadow-sm ring-1 ring-primary/30"
                  : isSecondary
                    ? "desk-panel-muted border-foreground/15 p-3"
                    : "desk-panel-muted p-3"
              }
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={candidate.status === "supported" ? "secondary" : "outline"}>
                      {CANDIDATE_STATUS_LABEL[candidate.status]}
                    </Badge>
                    {isPrimary && (
                      <Badge className="bg-primary text-primary-foreground hover:bg-primary">
                        Primary
                      </Badge>
                    )}
                    {isSecondary && !isPrimary && (
                      <Badge variant="outline" className="text-foreground/80">
                        Also tracking
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <label
                      className={`flex items-center gap-1 text-xs ${
                        isPrimary ? "text-muted-foreground/50" : "text-muted-foreground"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSecondary}
                        onChange={() => onToggleSecondary(candidate.id)}
                        disabled={isPrimary}
                      />
                      Also track
                    </label>
                    <button
                      type="button"
                      onClick={() => onSelectPrimary(candidate.id)}
                      aria-pressed={isPrimary}
                      className={
                        isPrimary
                          ? "bg-primary text-primary-foreground rounded-md border border-primary px-2.5 py-1 text-xs font-semibold shadow-sm"
                          : "border-input bg-background hover:bg-accent hover:text-accent-foreground text-foreground rounded-md border px-2 py-1 text-xs font-medium transition-colors"
                      }
                    >
                      {isPrimary ? "Primary" : "Choose"}
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold leading-snug">{candidate.label}</h4>
                  <p className="text-muted-foreground text-xs leading-5">
                    {candidate.rationale}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {selection.primaryOutcome && (
        <div className="desk-panel-muted space-y-2 p-3">
          <label htmlFor="first-opened-primary-outcome-refinement" className="text-sm font-medium">
            Refine Primary Learning Outcome
          </label>
          <textarea
            id="first-opened-primary-outcome-refinement"
            value={refinedLabel}
            onChange={(event) => onRefinedLabelChange(event.target.value)}
            className="border-input bg-background min-h-20 w-full rounded-md border px-3 py-2 text-sm"
          />
        </div>
      )}

      <details className="desk-panel-muted p-3">
        <summary className="cursor-pointer text-sm font-medium">
          Compare all outcomes
        </summary>
        <div className="mt-3">{fullOutcomeSelection}</div>
      </details>
    </section>
  );
}

function FitSection({
  fitState,
  currentCalibration,
  currentOutcome,
  onStart,
  resourceId,
  onJumpToSegment,
}: {
  fitState:
    | { kind: "idle" }
    | { kind: "starting" }
    | { kind: "pending"; outcomeId: string; previousComputed?: ComputedFitSectionState }
    | ComputedFitSectionState
    | { kind: "failed"; message: string };
  currentCalibration: CalibrationState;
  currentOutcome: { label: string; bloomLevel: string; rationale: string };
  onStart: () => void;
  resourceId: string;
  onJumpToSegment?: (startSeconds: number) => void;
}) {
  const visibleComputedFit =
    fitState.kind === "computed"
      ? fitState
      : fitState.kind === "pending" && fitState.previousComputed
        ? { ...fitState.previousComputed, isRefreshing: true }
        : null;

  if (visibleComputedFit) {
    return (
      <ComputedFitSection
        fitState={visibleComputedFit}
        currentCalibration={currentCalibration}
        currentOutcome={currentOutcome}
        onStart={onStart}
        resourceId={resourceId}
        onJumpToSegment={onJumpToSegment}
      />
    );
  }

  if (fitState.kind === "idle") {
    return (
      <div className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">Resource Fit</h2>
          <p className="text-sm text-muted-foreground">
            See whether this resource is worth your time for your selected outcome.
          </p>
        </div>
        <Button onClick={onStart} className="h-10 gap-2">
          <Compass className="size-4" aria-hidden="true" />
          See how this fits
        </Button>
      </div>
    );
  }

  if (fitState.kind === "starting" || fitState.kind === "pending") {
    return (
      <div
        aria-live="polite"
        data-testid="resource-fit-pending"
        className="space-y-2"
      >
        <h2 className="text-lg font-semibold">Resource Fit</h2>
        <div className="desk-panel-muted flex items-center gap-2 p-3 text-sm">
          <span className="bg-primary inline-block size-2 animate-pulse rounded-full" />
          <span className="text-muted-foreground">
            Reading the resource for your outcome…
          </span>
        </div>
      </div>
    );
  }

  if (fitState.kind !== "failed") return null;

  return (
    <div className="space-y-2">
      <h2 className="text-lg font-semibold">Resource Fit</h2>
      <div className="rounded-md border border-destructive/60 bg-destructive/5 p-3 text-sm">
        <p className="font-medium text-destructive">Could not compute fit</p>
        <p className="mt-1 text-muted-foreground">{fitState.message}</p>
        <Button
          size="sm"
          variant="outline"
          className="mt-2 h-8 gap-2"
          onClick={onStart}
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Try again
        </Button>
      </div>
    </div>
  );
}

type ComputedFitSectionState = {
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

function ComputedFitWatchPlan({
  fitState,
  currentCalibration,
  currentOutcome,
  onStart,
  resourceId,
  onJumpToSegment,
  resource,
  player,
  onImportAnother,
}: {
  fitState: ComputedFitSectionState;
  currentCalibration: CalibrationState;
  currentOutcome: { label: string; bloomLevel: string; rationale: string };
  onStart: () => void;
  resourceId: string;
  onJumpToSegment?: (startSeconds: number) => void;
  resource: ResourceSummary;
  player: React.ReactNode;
  onImportAnother?: () => void;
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
  const firstRecommendedSegment = fitState.fit.topRecommendedSegmentIndexes
    .map((index) => fitState.fit.segments[index])
    .find((segment) => Boolean(segment));
  const firstSegmentStartLabel = firstRecommendedSegment
    ? formatTimestamp(firstRecommendedSegment.startSeconds)
    : undefined;

  const secondaryAnalysis = (
    <>
      <AnalysisSnapshotNotice
        basis={snapshotBasis}
        isStale={isStale}
        reasons={staleReasons}
        isRefreshing={fitState.isRefreshing ?? false}
        onRefresh={onStart}
      />
      {fitState.refreshFailureMessage && (
        <>
          <Separator />
          <div
            role="status"
            className="rounded-md border border-destructive/50 bg-destructive/5 p-3 text-sm"
          >
            <p className="font-medium text-destructive">Refresh did not complete</p>
            <p className="mt-1 text-muted-foreground">
              Keeping the prior guidance visible. {fitState.refreshFailureMessage}
            </p>
          </div>
        </>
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
        evidenceDesign={evidenceDesign}
      />
    </>
  );

  return (
    <FitReadyResourceLayout
      resource={resource}
      outcomeLabel={snapshotOutcomeLabel}
      watchValueLabel={VERDICT_LABEL[fitState.fit.wholeResourceFit.verdict]}
      firstSegmentStartLabel={firstSegmentStartLabel}
      onStartWatching={
        firstRecommendedSegment && onJumpToSegment
          ? () => onJumpToSegment(firstRecommendedSegment.startSeconds)
          : undefined
      }
      player={player}
      segmentList={
        <ResourceSegmentList
          fit={fitState.fit}
          onJumpToSegment={onJumpToSegment}
        />
      }
      whyWorthTime={
        <>
          <p>{fitState.fit.wholeResourceFit.rationale}</p>
          {fitState.fit.wholeResourceFit.salvageNote && (
            <p className="mt-2">
              {fitState.fit.wholeResourceFit.salvageNote}
            </p>
          )}
        </>
      }
      secondaryAnalysis={secondaryAnalysis}
      onImportAnother={onImportAnother}
    />
  );
}

function ComputedFitSection({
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
      <ResourceSegmentList
        fit={fitState.fit}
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
        evidenceDesign={evidenceDesign}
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
