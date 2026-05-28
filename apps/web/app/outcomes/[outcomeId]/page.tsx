"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { OpenedLearningOutcome, ResourceAttachment } from "@broadly/domain";

type LoadState =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "unauthenticated" }
  | { kind: "error"; message: string }
  | { kind: "found"; opened: OpenedLearningOutcome; attachments: readonly ResourceAttachment[] };

export default function OpenedOutcomePage({
  params,
}: {
  params: Promise<{ outcomeId: string }>;
}) {
  const { outcomeId } = use(params);
  const [state, setState] = useState<LoadState>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/opened-outcomes/${encodeURIComponent(outcomeId)}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.status === 401) {
          setState({ kind: "unauthenticated" });
          return;
        }
        if (res.status === 404 || data?.kind === "not-found") {
          setState({ kind: "missing" });
          return;
        }
        if (!res.ok || !data?.ok) {
          setState({ kind: "error", message: data?.message ?? "Unable to load this outcome." });
          return;
        }
        setState({
          kind: "found",
          opened: data.opened,
          attachments: data.attachments,
        });
      })
      .catch(() => {
        if (!cancelled) setState({ kind: "error", message: "Network error." });
      });
    return () => {
      cancelled = true;
    };
  }, [outcomeId]);

  if (state.kind === "loading") {
    return (
      <main className="desk-shell flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Opening your outcome…</p>
      </main>
    );
  }

  if (state.kind === "unauthenticated") {
    return <OutcomeMessage title="Sign in to open this outcome" body="This outcome is private to a learner workspace." />;
  }

  if (state.kind === "missing") {
    return (
      <OutcomeMessage
        title="Outcome not found"
        body="We couldn't find this Learning Outcome in your workspace. It may have been removed, or you might be signed in to a different workspace."
      />
    );
  }

  if (state.kind === "error") {
    return <OutcomeMessage title="Something went wrong" body={state.message} />;
  }

  const { opened, attachments } = state;
  const displayLabel = opened.refinedLabel ?? opened.label;

  return (
    <main className="desk-shell">
      <div className="desk-page space-y-6">
        <div>
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 rounded-md px-1 text-sm transition-colors"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Learner Home
          </Link>
        </div>
        <section className="desk-panel space-y-4 p-5 sm:p-6">
          <div className="desk-kicker flex items-center gap-2">
            <Compass className="size-4" aria-hidden="true" />
            Learning Outcome
          </div>
          <h1 className="text-2xl font-semibold leading-tight">{displayLabel}</h1>
          <p className="text-muted-foreground text-sm">{opened.rationale}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="secondary" className="text-[10px] uppercase tracking-wide">
              {opened.bloomLevel}
            </Badge>
            {opened.refinedLabel && opened.refinedLabel !== opened.label && (
              <span className="text-muted-foreground">
                Refined from “{opened.label}”
              </span>
            )}
          </div>
        </section>

        <section className="desk-panel p-5 sm:p-6" aria-labelledby="attached-resources">
          <h2 id="attached-resources" className="text-base font-semibold">
            Attached Learning Resources
          </h2>
          {attachments.length === 0 ? (
            <p className="text-muted-foreground mt-3 text-sm">
              No resources attached to this outcome yet. Import one from{" "}
              <Link href="/" className="underline">
                Learner Home
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-3 space-y-2" data-testid="attached-resource-list">
              {attachments.map((a) => (
                <li key={a.resourceId}>
                  <Link
                    href={`/outcomes/${encodeURIComponent(opened.openedOutcomeId)}/resources/${encodeURIComponent(a.resourceId)}`}
                    className="desk-panel-muted hover:bg-muted/80 focus-visible:ring-ring/40 group block w-full p-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2"
                    data-testid="attached-resource-link"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="truncate font-medium">{a.resourceId}</span>
                      <Badge variant="outline" className="text-[10px]">
                        {a.state}
                      </Badge>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

function OutcomeMessage({ title, body }: { title: string; body: string }) {
  return (
    <main className="desk-shell flex items-center justify-center">
      <div className="max-w-md space-y-3 text-center">
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="text-muted-foreground text-sm leading-6">{body}</p>
        <Link
          href="/"
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Learner Home
        </Link>
      </div>
    </main>
  );
}
