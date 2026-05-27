import React from "react";
import { Badge } from "./ui/badge";
import type {
  OutcomeCandidateStatus,
  OutcomeSelectionModel,
  OutcomeSelectionState,
} from "../lib/outcome-selection";
import type { BloomLevel } from "@broadly/ai-tasks";

const BLOOM_LABELS: Record<BloomLevel, string> = {
  remember: "Remember",
  understand: "Understand",
  apply: "Apply",
  analyze: "Analyze",
  evaluate: "Evaluate",
  create: "Create",
};

const STATUS_LABELS: Record<OutcomeCandidateStatus, string> = {
  supported: "Supported",
  partial: "Partial",
  extension: "Extension",
};

export function OutcomeSelectionPanel({
  model,
  selection,
  refinedLabel,
  onSelectPrimary,
  onToggleSecondary,
  onRefinedLabelChange,
}: {
  model: OutcomeSelectionModel;
  selection?: OutcomeSelectionState;
  refinedLabel?: string;
  onSelectPrimary?: (candidateId: string) => void;
  onToggleSecondary?: (candidateId: string) => void;
  onRefinedLabelChange?: (label: string) => void;
}) {
  const primaryCandidateId = selection?.primaryOutcome?.candidateId ?? null;
  const secondaryCandidateIds = new Set(
    selection?.secondaryOutcomes.map((outcome) => outcome.candidateId) ?? []
  );

  return (
    <section className="space-y-4" aria-labelledby="outcome-candidates-title">
      <div className="space-y-1">
        <h2 id="outcome-candidates-title" className="text-lg font-semibold">
          Outcome Candidates
        </h2>
        <p className="text-muted-foreground text-sm">
          Pick the learning outcome you want this resource to serve.
        </p>
      </div>

      <div className="space-y-4">
        {model.groups.map((group) => (
          <div key={group.bloomLevel} className="space-y-2">
            <h3 className="text-sm font-medium">{BLOOM_LABELS[group.bloomLevel]}</h3>
            <div className="space-y-2">
              {group.candidates.map((candidate) => {
                const isPrimary = primaryCandidateId === candidate.id;
                const isSecondary = secondaryCandidateIds.has(candidate.id);
                const articleClass = isPrimary
                  ? "relative rounded-lg border-2 border-primary bg-primary/5 p-4 shadow-sm ring-1 ring-primary/30"
                  : isSecondary
                    ? "desk-panel-muted border-foreground/15 p-4"
                    : "desk-panel-muted p-4";
                return (
                  <article key={candidate.id} className={articleClass}>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Badge variant={candidate.status === "supported" ? "secondary" : "outline"}>
                            {STATUS_LABELS[candidate.status]}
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
                          {onToggleSecondary && (
                            <label
                              className={`flex items-center gap-1 text-xs ${
                                isPrimary
                                  ? "text-muted-foreground/50"
                                  : "text-muted-foreground"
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
                          )}
                          {onSelectPrimary && (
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
                          )}
                        </div>
                      </div>
                      <h4
                        className={
                          isPrimary
                            ? "text-base font-semibold leading-snug text-foreground"
                            : "text-base font-semibold leading-snug"
                        }
                      >
                        {candidate.label}
                      </h4>
                      <p className="text-muted-foreground text-sm leading-6">{candidate.rationale}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {selection?.primaryOutcome && onRefinedLabelChange && (
        <div className="desk-panel-muted space-y-2 p-3">
          <label htmlFor="primary-outcome-refinement" className="text-sm font-medium">
            Refine Primary Learning Outcome
          </label>
          <textarea
            id="primary-outcome-refinement"
            value={refinedLabel ?? selection.primaryOutcome.label}
            onChange={(event) => onRefinedLabelChange(event.target.value)}
            className="border-input bg-background min-h-20 w-full rounded-md border px-3 py-2 text-sm"
          />
        </div>
      )}
    </section>
  );
}
