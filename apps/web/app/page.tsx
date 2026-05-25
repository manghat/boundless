"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { OutcomeSelectionPanel } from "@/components/outcome-selection-panel";
import { LearnerCalibration } from "@/components/learner-calibration";
import { EMPTY_CALIBRATION, type CalibrationState } from "@/lib/calibration";
import { demoOutcomeCandidateGeneration } from "@/lib/demo-outcome-candidates";
import type { IngestResult, IngestedResource } from "@/lib/ingest";
import {
  buildOutcomeSelectionModel,
  buildOutcomeSelectionState,
  saveSecondaryOutcomes,
  selectPrimaryOutcome,
} from "@/lib/outcome-selection";
import { isValidYouTubeUrl } from "@/lib/youtube";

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
  | { stage: "done"; resource: IngestedResource }
  | { stage: "error"; kind: string; message: string };

const OUTCOME_SELECTION_MODEL = buildOutcomeSelectionModel(demoOutcomeCandidateGeneration);

export default function Home() {
  const [url, setUrl] = useState("");
  const [validationError, setValidationError] = useState("");
  const [state, setState] = useState<PageState>({ stage: "idle" });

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

      const data = (await res.json()) as IngestResult;

      if (data.ok) {
        setState({ stage: "done", resource: data.resource });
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

  function handleReset() {
    setState({ stage: "idle" });
    setUrl("");
    setValidationError("");
  }

  if (state.stage === "done") {
    return <ResourceView resource={state.resource} onReset={handleReset} />;
  }

  if (state.stage === "error") {
    return <ErrorView kind={state.kind} message={state.message} onReset={handleReset} />;
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-24">
      <div className="w-full max-w-lg space-y-8">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-semibold tracking-tight">Broadly Learning</h1>
          <p className="text-muted-foreground text-sm">
            Paste a YouTube URL to build your outcome-centered Learning Map.
          </p>
        </div>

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

        <p className="text-muted-foreground text-center text-xs">
          Supports youtube.com and youtu.be links · A transcript is required to build a Learning Map
        </p>
      </div>
    </main>
  );
}

function ResourceView({ resource, onReset }: { resource: IngestedResource; onReset: () => void }) {
  const { metadata, transcript, transcriptAvailable, provenance, freshness } = resource;
  const [outcomeSelection, setOutcomeSelection] = useState(() =>
    buildOutcomeSelectionState(OUTCOME_SELECTION_MODEL)
  );
  const [refinedPrimaryLabel, setRefinedPrimaryLabel] = useState("");
  const [calibration, setCalibration] = useState<CalibrationState>(EMPTY_CALIBRATION);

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
            <Badge variant="secondary">Imported</Badge>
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
            <OutcomeSelectionPanel
              model={OUTCOME_SELECTION_MODEL}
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
          </CardContent>
        </Card>

        <p className="text-muted-foreground text-center text-xs">
          Resource cached locally · Learning Map analysis coming next
        </p>
      </div>
    </main>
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
