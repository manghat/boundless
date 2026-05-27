"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { OutcomeSelectionPanel } from "@/components/outcome-selection-panel";
import { LearnerCalibration } from "@/components/learner-calibration";
import { ResourceFitPanel } from "@/components/resource-fit-panel";
import { EMPTY_CALIBRATION, isCalibrationComplete, type CalibrationState } from "@/lib/calibration";
import { demoOutcomeCandidateGeneration } from "@/lib/demo-outcome-candidates";
import type { IngestedResource } from "@/lib/ingest";
import {
  buildOutcomeSelectionModel,
  buildOutcomeSelectionState,
  saveSecondaryOutcomes,
  selectPrimaryOutcome,
} from "@/lib/outcome-selection";
import { isValidYouTubeUrl } from "@/lib/youtube";
import type { OutcomeCandidateGenerationOutput, ResourceFitOutput } from "@broadly/ai-tasks";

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
    <main className="flex min-h-screen flex-col items-center px-4 py-16">
      <div className="w-full max-w-2xl space-y-10">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-semibold tracking-tight">Broadly Learning</h1>
          <p className="text-muted-foreground text-sm">
            {hasLibrary
              ? "Pick up where you left off, or add a new resource."
              : "Paste a YouTube URL to build your outcome-centered Learning Map."}
          </p>
        </div>

        {hasLibrary && (
          <LibrarySection
            items={library!}
            onResume={handleResume}
            resumingId={resumingId}
          />
        )}

        <div className={hasLibrary ? "space-y-3" : "space-y-3"}>
          {hasLibrary && (
            <h2 className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Add another
            </h2>
          )}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex gap-2">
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
                className="flex-1"
                disabled={state.stage === "submitting"}
              />
              <Button type="submit" disabled={state.stage === "submitting" || !url.trim()}>
                {state.stage === "submitting" ? "Importing…" : "Import"}
              </Button>
            </div>
            {validationError && <p className="text-destructive text-sm">{validationError}</p>}
          </form>

          <p className="text-muted-foreground text-xs">
            Supports youtube.com and youtu.be links · A transcript is required to build a Learning Map
          </p>
        </div>
      </div>
    </main>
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
    <section aria-labelledby="library-heading" className="space-y-3">
      <div className="flex items-baseline justify-between">
        <h2 id="library-heading" className="text-lg font-semibold">
          Your library
        </h2>
        <span className="text-muted-foreground text-xs">
          {items.length} {items.length === 1 ? "resource" : "resources"}
        </span>
      </div>
      <ul className="space-y-2" data-testid="library-list">
        {items.map((item) => (
          <li key={item.resourceId}>
            <button
              type="button"
              onClick={() => onResume(item.resourceId)}
              disabled={resumingId !== null}
              data-testid="library-item"
              className="border-border/60 hover:bg-muted/40 focus-visible:ring-ring/40 group w-full rounded-md border p-3 text-left transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2"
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

        // pending — keep polling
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

    poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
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

  type FitState =
    | { kind: "idle" }
    | { kind: "starting" }
    | { kind: "pending"; outcomeId: string }
    | {
        kind: "computed";
        outcomeId: string;
        fit: ResourceFitOutput;
        calibrationSnapshot: CalibrationState;
        projectionVersion: number;
      }
    | { kind: "failed"; message: string };
  const [fitState, setFitState] = useState<FitState>({ kind: "idle" });

  const primaryOutcome = outcomeSelection.primaryOutcome;
  const calibrationComplete = isCalibrationComplete(calibration);

  // Reset fit when the primary outcome changes (different outcomeId → fresh story).
  useEffect(() => {
    setFitState({ kind: "idle" });
  }, [primaryOutcome?.candidateId, primaryOutcome?.label]);

  async function startFit() {
    if (!primaryOutcome || !calibrationComplete) return;
    const primaryCandidate = outcomeSelection.candidates.find(
      (c) => c.id === primaryOutcome.candidateId,
    );
    const rationale = primaryCandidate?.rationale ?? "";
    setFitState({ kind: "starting" });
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
        setFitState({ kind: "failed", message: data.message });
        return;
      }
      setFitState({ kind: "pending", outcomeId: data.outcomeId });
    } catch (err) {
      setFitState({
        kind: "failed",
        message: err instanceof Error ? err.message : "Network error",
      });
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

    async function poll() {
      if (cancelled) return;
      attempts += 1;
      try {
        const res = await fetch(
          `/api/resource-fit/${encodeURIComponent(resourceId)}?outcomeId=${encodeURIComponent(outcomeId)}`,
        );
        const data = await res.json();
        if (cancelled) return;

        if (!data.ok) {
          setFitState({ kind: "failed", message: data.message ?? data.kind });
          return;
        }
        if (data.status === "computed" && data.fitOutput) {
          setFitState({
            kind: "computed",
            outcomeId,
            fit: data.fitOutput as ResourceFitOutput,
            calibrationSnapshot: data.calibrationSnapshot,
            projectionVersion: data.projectionVersion,
          });
          return;
        }
        if (data.status === "failed") {
          setFitState({
            kind: "failed",
            message: data.failureMessage ?? "Fit computation failed.",
          });
          return;
        }
        if (attempts < maxAttempts) {
          timer = setTimeout(poll, 2000);
        } else {
          setFitState({
            kind: "failed",
            message: "Fit computation is taking longer than expected.",
          });
        }
      } catch {
        if (!cancelled && attempts < maxAttempts) {
          timer = setTimeout(poll, 4000);
        }
      }
    }

    poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [fitState.kind === "pending" ? fitState.outcomeId : null, resourceId]); // eslint-disable-line react-hooks/exhaustive-deps

  // When the candidates feed swaps (e.g. generated arrives), reset selection.
  useEffect(() => {
    setOutcomeSelection(buildOutcomeSelectionState(outcomeModel));
    setRefinedPrimaryLabel("");
  }, [outcomeModel]);

  function handleSelectPrimary(candidateId: string) {
    const secondaryIds = outcomeSelection.secondaryOutcomes.map((outcome) => outcome.candidateId);
    const nextSelection = selectPrimaryOutcome(outcomeSelection, candidateId, secondaryIds);
    setOutcomeSelection(nextSelection);
    setRefinedPrimaryLabel(nextSelection.primaryOutcome?.label ?? "");
  }

  function handleToggleSecondary(candidateId: string) {
    const currentIds = outcomeSelection.secondaryOutcomes.map((outcome) => outcome.candidateId);
    const nextIds = currentIds.includes(candidateId)
      ? currentIds.filter((id) => id !== candidateId)
      : [...currentIds, candidateId];

    setOutcomeSelection(saveSecondaryOutcomes(outcomeSelection, nextIds));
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
  }

  return (
    <main className="flex min-h-screen flex-col items-center px-4 py-16">
      <div className="w-full max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={onReset}
            className="text-muted-foreground hover:text-foreground text-sm transition-colors"
          >
            ← Import another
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

        <Card>
          <CardHeader>
            <div className="space-y-1">
              <CardTitle className="text-xl">{metadata.title}</CardTitle>
              <CardDescription>
                {metadata.channelName}
                {metadata.durationSeconds !== null && ` · ${formatDuration(metadata.durationSeconds)}`}
                {metadata.publishedAt && ` · ${formatDate(metadata.publishedAt)}`}
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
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
                <div className="space-y-3">
                  <h2 className="text-sm font-medium">Transcript Preview</h2>
                  <p className="text-muted-foreground text-xs">
                    First 5 segments — full transcript cached for Learning Map analysis.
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
            <OutcomeSelectionPanel
              model={outcomeModel}
              selection={outcomeSelection}
              refinedLabel={refinedPrimaryLabel}
              onSelectPrimary={handleSelectPrimary}
              onToggleSecondary={handleToggleSecondary}
              onRefinedLabelChange={handleRefinedLabelChange}
            />

            {outcomeSelection.primaryOutcome && (
              <>
                <Separator />
                <LearnerCalibration
                  state={calibration}
                  onChange={setCalibration}
                  primaryOutcomeLabel={outcomeSelection.primaryOutcome.label}
                />
              </>
            )}

            {primaryOutcome && calibrationComplete && (
              <>
                <Separator />
                <FitSection
                  fitState={fitState}
                  currentCalibration={calibration}
                  onStart={startFit}
                />
              </>
            )}
          </CardContent>
        </Card>

        <p className="text-muted-foreground text-center text-xs">
          Resource cached locally · Learning Map analysis coming next
        </p>
      </div>
    </main>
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
        className="border-border/60 bg-muted/30 flex items-center gap-2 rounded-md border p-3 text-xs"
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
        className="border-destructive/60 bg-destructive/5 rounded-md border p-3 text-xs"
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
      className="border-border/60 bg-muted/20 flex items-center gap-2 rounded-md border p-3 text-xs"
    >
      <span className="inline-block size-2 animate-pulse rounded-full bg-blue-500" />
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
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-24">
      <div className="w-full max-w-lg space-y-6">
        <Card>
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
            className="text-muted-foreground hover:text-foreground text-sm transition-colors"
          >
            ← Try a different URL
          </button>
        </div>
      </div>
    </main>
  );
}

function FitSection({
  fitState,
  currentCalibration,
  onStart,
}: {
  fitState:
    | { kind: "idle" }
    | { kind: "starting" }
    | { kind: "pending"; outcomeId: string }
    | {
        kind: "computed";
        outcomeId: string;
        fit: ResourceFitOutput;
        calibrationSnapshot: CalibrationState;
        projectionVersion: number;
      }
    | { kind: "failed"; message: string };
  currentCalibration: CalibrationState;
  onStart: () => void;
}) {
  if (fitState.kind === "idle") {
    return (
      <div className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">Resource Fit</h2>
          <p className="text-sm text-muted-foreground">
            See whether this resource is worth your time for your selected outcome.
          </p>
        </div>
        <Button onClick={onStart} className="h-10">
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
        <div className="flex items-center gap-2 rounded-md border border-border bg-muted/30 p-3 text-sm">
          <span className="inline-block size-2 animate-pulse rounded-full bg-blue-500" />
          <span className="text-muted-foreground">
            Reading the resource for your outcome…
          </span>
        </div>
      </div>
    );
  }

  if (fitState.kind === "failed") {
    return (
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Resource Fit</h2>
        <div className="rounded-md border border-destructive/60 bg-destructive/5 p-3 text-sm">
          <p className="font-medium text-destructive">Could not compute fit</p>
          <p className="mt-1 text-muted-foreground">{fitState.message}</p>
          <Button
            size="sm"
            variant="outline"
            className="mt-2 h-8"
            onClick={onStart}
          >
            Try again
          </Button>
        </div>
      </div>
    );
  }

  // computed
  const isStale =
    currentCalibration.familiarity !== fitState.calibrationSnapshot.familiarity ||
    currentCalibration.intendedUse !== fitState.calibrationSnapshot.intendedUse ||
    currentCalibration.preferredPath !== fitState.calibrationSnapshot.preferredPath ||
    currentCalibration.priorApplication !== fitState.calibrationSnapshot.priorApplication;

  return (
    <ResourceFitPanel
      fit={fitState.fit}
      isStale={isStale}
      onRecompute={onStart}
      isRecomputing={false}
    />
  );
}
