"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResourceWorkbench } from "@/components/resource-workbench";
import type { IngestedResource } from "@/lib/ingest";
import type { LearnerOpenedOutcomeSummary } from "@broadly/db";

export function ResourceImportBridge({
  resource,
  resourceId,
  resumed,
  activeOutcomes,
  onBack,
}: {
  resource: IngestedResource;
  resourceId: string;
  resumed: boolean;
  activeOutcomes: readonly LearnerOpenedOutcomeSummary[];
  onBack?: () => void;
}) {
  const router = useRouter();
  // When the server-rendered route doesn't pass a back handler (function props
  // aren't serializable across the server boundary), fall back to navigating
  // home so the workbench reset control keeps working.
  const handleBack = onBack ?? (() => router.push("/"));
  const [attachState, setAttachState] = useState<
    { kind: "idle" } | { kind: "attaching"; id: string } | { kind: "error"; message: string }
  >({ kind: "idle" });

  function navigateToOutcomeResource(openedOutcomeId: string) {
    router.push(
      `/outcomes/${encodeURIComponent(openedOutcomeId)}/resources/${encodeURIComponent(resourceId)}`,
    );
  }

  async function attachToExisting(openedOutcomeId: string) {
    setAttachState({ kind: "attaching", id: openedOutcomeId });
    try {
      const res = await fetch(
        `/api/opened-outcomes/${encodeURIComponent(openedOutcomeId)}/attach`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resourceId }),
        },
      );
      const data = (await res.json()) as
        | { ok: true; opened: { openedOutcomeId: string } }
        | { ok: false; kind: string; message?: string };
      if (!data.ok) {
        setAttachState({
          kind: "error",
          message: data.message ?? "Could not attach this resource to that outcome.",
        });
        return;
      }
      navigateToOutcomeResource(data.opened.openedOutcomeId);
    } catch {
      setAttachState({
        kind: "error",
        message: "Network error while attaching. Please try again.",
      });
    }
  }

  return (
    <>
      {activeOutcomes.length > 0 && (
        <AttachToExistingBanner
          outcomes={activeOutcomes}
          attachState={attachState}
          onAttach={attachToExisting}
        />
      )}
      <ResourceWorkbench
        resource={resource}
        resourceId={resourceId}
        resumed={resumed}
        onReset={handleBack}
        onOpenedOutcomeKnown={navigateToOutcomeResource}
      />
    </>
  );
}

function AttachToExistingBanner({
  outcomes,
  attachState,
  onAttach,
}: {
  outcomes: readonly LearnerOpenedOutcomeSummary[];
  attachState:
    | { kind: "idle" }
    | { kind: "attaching"; id: string }
    | { kind: "error"; message: string };
  onAttach: (openedOutcomeId: string) => void;
}) {
  return (
    <div
      className="desk-shell pt-6"
      aria-labelledby="attach-banner-title"
      data-testid="attach-to-existing-banner"
    >
      <div className="desk-page">
        <section className="desk-panel space-y-3 p-4">
          <div className="space-y-1">
            <h2
              id="attach-banner-title"
              className="text-sm font-semibold flex items-center gap-2"
            >
              <Plus className="size-4" aria-hidden="true" />
              Attach this resource to an existing outcome
            </h2>
            <p className="text-muted-foreground text-xs leading-5">
              Or keep going below to start a fresh outcome from this resource.
            </p>
          </div>
          <ul className="flex flex-wrap gap-2" data-testid="attach-target-list">
            {outcomes.map((summary) => {
              const isAttaching =
                attachState.kind === "attaching" &&
                attachState.id === summary.opened.openedOutcomeId;
              const displayLabel =
                summary.opened.refinedLabel ?? summary.opened.label;
              return (
                <li key={summary.opened.openedOutcomeId}>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs"
                    onClick={() => onAttach(summary.opened.openedOutcomeId)}
                    disabled={attachState.kind === "attaching"}
                    data-testid="attach-target-button"
                  >
                    {isAttaching ? "Attaching..." : displayLabel}
                  </Button>
                </li>
              );
            })}
          </ul>
          {attachState.kind === "error" && (
            <p className="text-destructive text-xs">{attachState.message}</p>
          )}
        </section>
      </div>
    </div>
  );
}
