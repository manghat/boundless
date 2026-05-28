"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Compass, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ResourceWorkbench } from "@/components/resource-workbench";
import type { IngestedResource } from "@/lib/ingest";
import { isValidYouTubeUrl } from "@/lib/youtube";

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

export default function Home() {
  const router = useRouter();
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
      <ResourceWorkbench
        resource={state.resource}
        resourceId={state.resourceId}
        resumed={state.resumed}
        onReset={handleReset}
        onOpenedOutcomeKnown={(openedOutcomeId) => {
          router.push(
            `/outcomes/${encodeURIComponent(openedOutcomeId)}/resources/${encodeURIComponent(state.resourceId)}`,
          );
        }}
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
