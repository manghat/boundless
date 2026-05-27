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
              {group.candidates.map((candidate) => (
                <article key={candidate.id} className="desk-panel-muted p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <Badge variant={candidate.status === "supported" ? "secondary" : "outline"}>
                        {STATUS_LABELS[candidate.status]}
                      </Badge>
                      <div className="flex items-center gap-2">
                        {onToggleSecondary && (
                          <label className="text-muted-foreground flex items-center gap-1 text-xs">
                            <input
                              type="checkbox"
                              checked={secondaryCandidateIds.has(candidate.id)}
                              onChange={() => onToggleSecondary(candidate.id)}
                              disabled={primaryCandidateId === candidate.id}
                            />
                            Save
                          </label>
                        )}
                        {onSelectPrimary && (
                          <button
                            type="button"
                            onClick={() => onSelectPrimary(candidate.id)}
                            className="border-input bg-background hover:bg-accent hover:text-accent-foreground text-foreground rounded-md border px-2 py-1 text-xs font-medium transition-colors"
                          >
                            {primaryCandidateId === candidate.id ? "Primary" : "Choose"}
                          </button>
                        )}
                      </div>
                    </div>
                    <h4 className="text-base font-semibold leading-snug">{candidate.label}</h4>
                    <p className="text-muted-foreground text-sm leading-6">{candidate.rationale}</p>
                  </div>
                </article>
              ))}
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
