"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, CheckCircle2, ClipboardList, Compass, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { OutcomeSelectionPanel } from "@/components/outcome-selection-panel";
import { LearnerCalibration } from "@/components/learner-calibration";
import { ResourceFitPanel } from "@/components/resource-fit-panel";
import { LearningQueuePanel } from "@/components/learning-queue-panel";
import { EvidenceDesignPanel } from "@/components/evidence-design-panel";
import { LearningGapsPanel } from "@/components/learning-gaps-panel";
import { EvidenceAssessmentPanel } from "@/components/evidence-assessment-panel";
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
import {
  buildOutcomeSelectionModel,
  buildOutcomeSelectionState,
  saveSecondaryOutcomes,
  selectPrimaryOutcome,
} from "@/lib/outcome-selection";
import { isValidYouTubeUrl } from "@/lib/youtube";
import { deriveOutcomeId } from "@/lib/resource-fit/outcome-id";
import {
  evidenceDesignFixture,
  type BloomLevel,
  type OutcomeCandidateGenerationOutput,
  type ResourceFitOutput,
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

function outcomeCandidatesProjectionKey(resourceId: string): string {
  return `outcome-candidates:${resourceId}`;
}

function resourceFitProjectionKey(resourceId: string, outcomeId: string): string {
  return `resource-fit:${resourceId}:${outcomeId}`;
}

type PageState =
  | { stage: "idle" }
  | { stage: "submitting" }
  | { stage: "done"; resource: IngestedResource; resourceId: string; resumed: boolean }
  | { stage: "error"; kind: string; message: string };

type LibraryItem = {
  resourceId: string;
  title: string;
  url: string;
  channelName: string;
  transcriptAvailable: boolean;
  importedAt: string;
  updatedAt: string;
  outcomeStatus: "pending" | "generated" | "failed" | null;
};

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
      updatedAt: string;
    }
  | { ok: false; kind: string; message?: string };

export default function Home() {
  const [url, setUrl] = useState("");
  const [validationError, setValidationError] = useState("");
  const [state, setState] = useState<PageState>({ stage: "idle" });
  const [library, setLibrary] = useState<LibraryItem[] | null>(null);
  const [resumingId, setResumingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadLibrary() {
      try {
        const res = await fetch("/api/imports");
        if (!res.ok) {
          if (!cancelled) setLibrary([]);
          return;
        }
        const data = (await res.json()) as
          | { ok: true; items: LibraryItem[] }
          | { ok: false };
        if (cancelled) return;
        setLibrary(data.ok ? data.items : []);
      } catch {
        if (!cancelled) setLibrary([]);
      }
    }
    loadLibrary();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setValidationError("");

    const trimmed = url.trim();
    if (!isValidYouTubeUrl(trimmed)) {
      setValidationError("Please paste a valid YouTube URL to import this Learning Resource.");
      return;
    }

    setState({ stage: "submitting" });

    try {
      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });

      const data = (await res.json()) as
        | { ok: true; resource: IngestedResource; resourceId: string; resumed?: boolean }
        | { ok: false; kind: string; message: string };

      if (data.ok) {
        setState({
          stage: "done",
          resource: data.resource,
          resourceId: data.resourceId,
          resumed: data.resumed === true,
        });
      } else {
        setState({ stage: "error", kind: data.kind, message: data.message });
      }
    } catch {
      setState({
        stage: "error",
        kind: "network",
        message: "Something went wrong connecting to the import service. Please try again.",
      });
    }
  }

  async function handleResume(resourceId: string) {
    setResumingId(resourceId);
    try {
      const res = await fetch(`/api/imports/${encodeURIComponent(resourceId)}`);
      const data = (await res.json()) as
        | { ok: true; resource: IngestedResource; resourceId: string }
        | { ok: false; kind: string };
      if (data.ok) {
        setState({ stage: "done", resource: data.resource, resourceId: data.resourceId, resumed: true });
      } else {
        setState({
          stage: "error",
          kind: data.kind,
          message: "We couldn't open that saved resource. Try importing it again.",
        });
      }
    } catch {
      setState({
        stage: "error",
        kind: "network",
        message: "Something went wrong loading that saved resource. Please try again.",
      });
    } finally {
      setResumingId(null);
    }
  }

  function handleReset() {
    setState({ stage: "idle" });
    setUrl("");
    setValidationError("");
  }

  if (state.stage === "done") {
    return (
      <ResourceView
        resource={state.resource}
        resourceId={state.resourceId}
        resumed={state.resumed}
        onReset={handleReset}
      />
    );
  }

  if (state.stage === "error") {
    return <ErrorView kind={state.kind} message={state.message} onReset={handleReset} />;
  }

  const hasLibrary = library !== null && library.length > 0;

  return (
    <main className="desk-shell flex items-center">
      <div className="desk-page grid items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)]">
        <section className="space-y-8">
          <div className="space-y-4">
            <div className="desk-kicker flex items-center gap-2">
              <Sparkles className="size-4" aria-hidden="true" />
              Broadly Learning
            </div>
            <div className="max-w-2xl space-y-4">
              <h1 className="text-4xl font-semibold leading-[1.03] tracking-normal sm:text-5xl">
                Start a learning map that feels alive.
              </h1>
              <p className="text-muted-foreground max-w-[68ch] text-base leading-7">
                Paste a resource and Broadly turns it into outcome candidates, calibration prompts, and a candid fit check for the learner you are today.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <MapStep index="1" title="Paste a resource" body="Bring in a YouTube learning resource with a transcript." />
            <MapStep index="2" title="Outcome map" body="Choose and refine the capability you want this resource to serve." />
            <MapStep index="3" title="Fit check" body="See what is worth using, what to skip, and what remains uncovered." />
          </div>

          {hasLibrary && (
            <LibrarySection
              items={library!}
              onResume={handleResume}
              resumingId={resumingId}
            />
          )}
        </section>

        <section className="desk-panel p-5 sm:p-6" aria-labelledby="import-title">
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <div className="bg-primary text-primary-foreground grid size-10 shrink-0 place-items-center rounded-lg">
                <Compass className="size-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 id="import-title" className="text-xl font-semibold">Start from a resource</h2>
                <p className="text-muted-foreground text-sm leading-6">
                  A transcript lets the map stay grounded in the resource, not generic advice.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {hasLibrary && (
                <p className="desk-kicker">
                  Add another
                </p>
              )}
              <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                <Input
                  type="url"
                  placeholder="https://youtube.com/watch?v=..."
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setValidationError("");
                  }}
                  aria-label="YouTube URL"
                  aria-invalid={!!validationError}
                  className="h-11"
                  disabled={state.stage === "submitting"}
                />
                <Button type="submit" className="h-11" disabled={state.stage === "submitting" || !url.trim()}>
                  {state.stage === "submitting" ? "Importing…" : "Import"}
                </Button>
              </div>
              {validationError && <p className="text-destructive text-sm">{validationError}</p>}
            </form>

            <div className="desk-panel-muted space-y-3 p-4">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="text-primary mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <p className="text-sm leading-6">
                  Supports youtube.com and youtu.be links. A transcript is required to build a Learning Map.
                </p>
              </div>
              <div className="desk-rule" />
              <p className="text-muted-foreground text-xs leading-5">
                Broadly keeps learner meaning in view: outcomes first, fit second, next actions only when they make sense.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function MapStep({ index, title, body }: { index: string; title: string; body: string }) {
  return (
    <article className="map-step">
      <span className="map-step-index">{index}</span>
      <div className="space-y-1">
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="text-muted-foreground text-xs leading-5">{body}</p>
      </div>
    </article>
  );
}

function LibrarySection({
  items,
  onResume,
  resumingId,
}: {
  items: LibraryItem[];
  onResume: (resourceId: string) => void;
  resumingId: string | null;
}) {
  return (
    <section aria-labelledby="library-heading" className="desk-panel p-4">
      <div className="flex items-baseline justify-between">
        <h2 id="library-heading" className="text-base font-semibold">
          Pick up where you left off
        </h2>
        <span className="text-muted-foreground text-xs">
          {items.length} {items.length === 1 ? "resource" : "resources"}
        </span>
      </div>
      <ul className="mt-3 space-y-2" data-testid="library-list">
        {items.map((item) => (
          <li key={item.resourceId}>
            <button
              type="button"
              onClick={() => onResume(item.resourceId)}
              disabled={resumingId !== null}
              data-testid="library-item"
              className="desk-panel-muted hover:bg-muted/80 focus-visible:ring-ring/40 group w-full p-3 text-left transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="text-muted-foreground truncate text-xs">
                    {item.channelName} · imported {formatDate(item.importedAt)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <OutcomeStatusBadge status={item.outcomeStatus} />
                  {resumingId === item.resourceId && (
                    <span className="text-muted-foreground text-xs">Opening…</span>
                  )}
                </div>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function OutcomeStatusBadge({
  status,
}: {
  status: "pending" | "generated" | "failed" | null;
}) {
  if (status === "generated") {
    return (
      <Badge variant="secondary" className="text-[10px]">
        Outcomes ready
      </Badge>
    );
  }
  if (status === "pending") {
    return (
      <Badge variant="outline" className="text-[10px]">
        Generating…
      </Badge>
    );
  }
  if (status === "failed") {
    return (
      <Badge variant="outline" className="text-destructive text-[10px]">
        Needs retry
      </Badge>
    );
  }
  return null;
}

function ResourceView({
  resource,
  resourceId,
  resumed,
  onReset,
}: {
  resource: IngestedResource;
  resourceId: string;
  resumed: boolean;
  onReset: () => void;
}) {
  const { metadata, transcript, transcriptAvailable, provenance, freshness } = resource;

  const [candidatesState, setCandidatesState] = useState<
    | { kind: "loading" }
    | { kind: "pending" }
    | { kind: "generated"; data: OutcomeCandidateGenerationOutput; projectionVersion: number }
    | { kind: "failed"; message: string; data: OutcomeCandidateGenerationOutput | null }
  >({ kind: "loading" });

  // Poll the projection endpoint until generation completes. The worker
  // typically takes 10-20s for a fresh resource.
  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let attempts = 0;
    const maxAttempts = 60; // ~2 minutes at 2s intervals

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
          // The /api/import handler best-effort writes a pending row, but if
          // it failed, the worker hasn't created one yet either. Keep polling.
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

        // pending, keep polling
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

  // Choose the candidates feed for the selection model: prefer generated,
  // then last-good (preserved on failure), then the demo fixture as a
  // visible-skeleton fallback during pending state.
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

  // Persisted learner intent (outcome pick + calibration). Loaded once per
  // resourceId; the candidates-swap effect and calibration-hydration effect
  // below apply it when the data is available.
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
  const projectionVersionsRef = useRef(new Map<string, number>());

  useEffect(() => {
    let cancelled = false;
    autoResumedFitRef.current = false;
    calibrationWriteKeyRef.current = null;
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

  // Hydrate calibration once when the persisted snapshot arrives.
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

  // Reset fit when the resource changes. Outcome/calibration changes keep the
  // last Analysis Snapshot visible and mark it stale instead of spending a new
  // fit computation automatically.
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

  // Poll the fit projection once a request is pending.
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

  // When the candidates feed swaps (e.g. generated arrives), rebuild the
  // selection. If we have a persisted outcome pick whose candidate still
  // exists in the new model, hydrate it; otherwise start fresh.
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
    }).catch(() => {});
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

  // Persist calibration once it becomes complete. Guarded against re-posting
  // the same payload (including the one we just hydrated).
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

  // Auto-resume fit on hydration: if both pieces are present and we haven't
  // already kicked off a fit this session, GET the existing projection
  // directly. If it exists (pending/computed), drop into the polling loop.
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

  return (
    <main className="desk-shell">
      <div className="desk-page space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onReset}
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 rounded-md px-1 text-sm transition-colors"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Import another
          </button>
          <div className="flex items-center gap-2">
            {freshness.isStale && (
              <Badge variant="outline" className="text-xs">
                Stale
              </Badge>
            )}
            {resumed ? (
              <Badge
                variant="secondary"
                data-testid="resumed-badge"
                title="Resumed from your library — no reprocessing needed"
              >
                Already imported · resumed
              </Badge>
            ) : (
              <Badge variant="secondary">Imported</Badge>
            )}
          </div>
        </div>

        <section className="desk-panel overflow-hidden" aria-labelledby="resource-title">
          <div className="grid border-b border-border/70 bg-muted/35 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:p-6">
            <div className="space-y-3">
              <div className="desk-kicker flex items-center gap-2">
                <ClipboardList className="size-4" aria-hidden="true" />
                Imported learning resource
              </div>
              <div className="space-y-2">
                <h1 id="resource-title" className="max-w-3xl text-2xl font-semibold leading-tight">
                  {metadata.title}
                </h1>
                <p className="text-muted-foreground text-sm">
                  {metadata.channelName}
                  {metadata.durationSeconds !== null && ` · ${formatDuration(metadata.durationSeconds)}`}
                  {metadata.publishedAt && ` · ${formatDate(metadata.publishedAt)}`}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-7 p-5 sm:p-6">
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span>
                Transcript:{" "}
                <span className={transcriptAvailable ? "text-foreground" : "text-destructive"}>
                  {transcriptAvailable ? `${transcript?.length ?? 0} segments` : "Not available"}
                </span>
              </span>
              <span>·</span>
              <span>Fetched {new Date(provenance.fetchedAt).toLocaleTimeString()}</span>
              <span>·</span>
              <span>via {provenance.metadataSource === "youtube-data-api" ? "YouTube API" : "oEmbed"}</span>
            </div>

            {transcript && transcript.length > 0 && (
              <>
                <Separator />
                <div className="desk-panel-muted space-y-3 p-4">
                  <h2 className="text-sm font-semibold">Transcript Preview</h2>
                  <p className="text-muted-foreground text-xs">
                    First 5 segments. Full transcript cached for Learning Map analysis.
                  </p>
                  <ul className="space-y-2">
                    {transcript.slice(0, 5).map((seg, i) => (
                      <li key={i} className="flex gap-3 text-sm">
                        <span className="text-muted-foreground font-mono text-xs w-12 shrink-0 pt-0.5">
                          {formatDuration(Math.floor(seg.startSeconds))}
                        </span>
                        <span>{seg.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}

            <Separator />
            <CandidatesStatus state={candidatesState} />
            <WorkbenchStep number="01" title="Shape the outcome">
              <OutcomeSelectionPanel
                model={outcomeModel}
                selection={outcomeSelection}
                refinedLabel={refinedPrimaryLabel}
                onSelectPrimary={handleSelectPrimary}
                onToggleSecondary={handleToggleSecondary}
                onRefinedLabelChange={handleRefinedLabelChange}
              />
            </WorkbenchStep>

            {outcomeSelection.primaryOutcome && (
              <>
                <Separator />
                <WorkbenchStep number="02" title="Make it personal">
                  <LearnerCalibration
                    state={calibration}
                    onChange={setCalibration}
                    primaryOutcomeLabel={outcomeSelection.primaryOutcome.label}
                  />
                </WorkbenchStep>
              </>
            )}

            {primaryOutcome && calibrationComplete && (
              <>
                <Separator />
                <WorkbenchStep number="03" title="Check the fit">
                  <FitSection
                    fitState={fitState}
                    currentCalibration={calibration}
                    currentOutcome={{
                      label: primaryOutcome.label,
                      bloomLevel: primaryOutcome.bloomLevel,
                      rationale:
                        outcomeSelection.candidates.find(
                          (c) => c.id === primaryOutcome.candidateId,
                        )?.rationale ?? "",
                    }}
                    onStart={startFit}
                    resourceId={resourceId}
                  />
                </WorkbenchStep>
              </>
            )}
          </div>
        </section>

        <p className="text-muted-foreground text-center text-xs">
          Resource cached locally · Learning Map analysis coming next
        </p>
      </div>
    </main>
  );
}

function WorkbenchStep({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-4 md:grid-cols-[5.5rem_minmax(0,1fr)]">
      <div className="flex items-center gap-2 md:block">
        <div className="text-primary font-mono text-sm font-semibold">{number}</div>
        <div className="desk-kicker md:mt-2">{title}</div>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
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

  // loading or pending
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

function ErrorView({
  kind,
  message,
  onReset,
}: {
  kind: string;
  message: string;
  onReset: () => void;
}) {
  const icon: Record<string, string> = {
    "no-transcript": "No transcript",
    private: "Private or restricted",
    unsupported: "Not supported",
    network: "Connection error",
  };

  return (
    <main className="desk-shell flex items-center justify-center">
      <div className="w-full max-w-lg space-y-6">
        <Card className="desk-panel">
          <CardHeader>
            <Badge variant="outline" className="w-fit">
              {icon[kind] ?? "Error"}
            </Badge>
            <CardTitle className="text-lg">This resource can&apos;t be imported</CardTitle>
            <CardDescription>{message}</CardDescription>
          </CardHeader>
        </Card>
        <div className="text-center">
          <button
            onClick={onReset}
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm transition-colors"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Try a different URL
          </button>
        </div>
      </div>
    </main>
  );
}

function FitSection({
  fitState,
  currentCalibration,
  currentOutcome,
  onStart,
  resourceId,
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

function ComputedFitSection({
  fitState,
  currentCalibration,
  currentOutcome,
  onStart,
  resourceId,
}: {
  fitState: ComputedFitSectionState;
  currentCalibration: CalibrationState;
  currentOutcome: { label: string; bloomLevel: string; rationale: string };
  onStart: () => void;
  resourceId: string;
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
