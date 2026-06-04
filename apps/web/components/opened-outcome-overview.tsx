import React from "react";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { OpenedLearningOutcome, ResourceAttachment } from "@broadly/domain";

/**
 * Server-rendered overview of an opened Learning Outcome and its attached
 * Learning Resources. A learner returning to an outcome sees this from
 * server-loaded data without waiting for client-side fetches.
 */
export function OpenedOutcomeOverview({
  opened,
  attachments,
}: {
  opened: OpenedLearningOutcome;
  attachments: readonly ResourceAttachment[];
}) {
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
