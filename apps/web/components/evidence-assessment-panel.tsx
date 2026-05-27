"use client";

import React from "react";
import { useState } from "react";
import { Check, FileText, MessagesSquare, PenLine, ScrollText, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  assessSubmittedEvidence,
  type EvidenceAssessmentModel,
} from "@/lib/evidence-assessment";
import { EvidenceKind } from "@broadly/domain";
import type { EvidenceDesignOutput } from "@broadly/ai-tasks";

const KIND_OPTIONS = [
  {
    kind: EvidenceKind.ReflectionNote,
    label: "Reflection Note",
    icon: PenLine,
  },
  {
    kind: EvidenceKind.EvidenceConversation,
    label: "Evidence Conversation",
    icon: MessagesSquare,
  },
  {
    kind: EvidenceKind.CreationArtifact,
    label: "Creation Artifact",
    icon: ScrollText,
  },
] as const;

const PROGRESS_LABEL: Record<string, string> = {
  "not-started": "Not started",
  exploring: "Exploring",
  developing: "Developing",
  demonstrated: "Demonstrated",
};

const COVERAGE_LABEL: Record<EvidenceAssessmentModel["evidenceCoverage"]["scope"], string> = {
  "broad-outcome": "Broad outcome",
  "narrow-concept": "Narrow concept",
  insufficient: "Insufficient",
};

export function EvidenceAssessmentPanel({
  primaryOutcomeLabel,
  evidenceDesign,
  initialAssessment,
}: {
  primaryOutcomeLabel: string;
  evidenceDesign: EvidenceDesignOutput;
  initialAssessment?: EvidenceAssessmentModel;
}) {
  const [kind, setKind] = useState<EvidenceKind>(EvidenceKind.ReflectionNote);
  const [content, setContent] = useState("");
  const [assessment, setAssessment] = useState<EvidenceAssessmentModel | null>(
    initialAssessment ?? null,
  );
  const [confirmedState, setConfirmedState] = useState<string | null>(null);

  function submitEvidence() {
    const nextAssessment = assessSubmittedEvidence({
      primaryOutcomeLabel,
      rubricPreview: evidenceDesign.rubricPreview,
      kind,
      content,
    });
    setAssessment(nextAssessment);
    setConfirmedState(null);
  }

  const selectedOption = KIND_OPTIONS.find((option) => option.kind === kind) ?? KIND_OPTIONS[0];

  return (
    <section className="space-y-4" aria-labelledby="evidence-assessment-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 id="evidence-assessment-title" className="text-lg font-semibold">
            Submit Learning Evidence
          </h2>
          <p className="text-muted-foreground text-sm leading-6">
            Show what you can do with {primaryOutcomeLabel}; coverage and progress stay separate.
          </p>
        </div>
        <Badge variant="secondary" className="gap-1 text-xs">
          <ShieldCheck className="size-3" aria-hidden="true" />
          Learner-owned
        </Badge>
      </div>

      <div className="grid gap-2 sm:grid-cols-3" role="list" aria-label="Evidence type">
        {KIND_OPTIONS.map((option) => {
          const Icon = option.icon;
          const selected = option.kind === kind;
          return (
            <button
              key={option.kind}
              type="button"
              onClick={() => setKind(option.kind)}
              aria-pressed={selected}
              className={`desk-panel-muted flex min-h-20 items-start gap-3 p-3 text-left transition-colors ${
                selected ? "ring-ring/40 ring-2" : "hover:bg-muted/80"
              }`}
            >
              <span className="bg-background grid size-8 shrink-0 place-items-center rounded-md border border-border/70">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{option.label}</span>
                <span className="text-muted-foreground mt-1 block text-xs leading-5">
                  {option.kind === EvidenceKind.ReflectionNote
                    ? evidenceDesign.reflectionPrompt
                    : option.kind === EvidenceKind.EvidenceConversation
                      ? evidenceDesign.evidenceConversationPlan.turns[0]?.prompt
                      : evidenceDesign.creationChallenge.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="desk-panel-muted space-y-3 p-4">
        <div className="flex items-center gap-2">
          <FileText className="text-muted-foreground size-4" aria-hidden="true" />
          <h3 className="text-sm font-semibold">{selectedOption.label}</h3>
        </div>
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={5}
          className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring min-h-28 w-full rounded-md border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          placeholder="Paste a reflection, conversation transcript, or artifact description…"
          aria-label="Learning evidence"
        />
        <Button type="button" onClick={submitEvidence} disabled={content.trim().length === 0}>
          Assess evidence
        </Button>
      </div>

      {assessment && (
        <div className="space-y-4" data-testid="evidence-assessment-result">
          <div className="grid gap-3 md:grid-cols-2">
            <ProgressCard
              title="Resource Coverage"
              label="Seen"
              body={assessment.resourceCoverage.rationale}
            />
            <ProgressCard
              title="Demonstrated Progress"
              label={PROGRESS_LABEL[confirmedState ?? assessment.demonstratedProgress.currentState]}
              body={assessment.demonstratedProgress.rationale}
            />
          </div>

          <div className="desk-panel-muted space-y-3 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="text-[10px]">
                Evidence Coverage: {COVERAGE_LABEL[assessment.evidenceCoverage.scope]}
              </Badge>
              <Badge variant="secondary" className="text-[10px]">
                {assessment.kind.replace("-", " ")}
              </Badge>
            </div>
            <p className="text-sm leading-6">{assessment.assessment}</p>
            <p className="text-muted-foreground text-xs leading-5">
              {assessment.evidenceCoverage.rationale}
            </p>
            <ul className="space-y-1.5">
              {assessment.rubricResults.map((result) => (
                <li key={result.criterion} className="flex items-start gap-2 text-xs leading-5">
                  <Check
                    className={`mt-0.5 size-3.5 shrink-0 ${
                      result.satisfied ? "text-primary" : "text-muted-foreground/40"
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    <span className="font-medium">{result.criterion}:</span>{" "}
                    {result.satisfied ? "shown" : result.whatGoodLooksLike}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {assessment.progressUpdateProposal && (
            <div className="rounded-md border border-primary/30 bg-primary/5 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-sm font-semibold">
                    Proposed progress:{" "}
                    {PROGRESS_LABEL[assessment.progressUpdateProposal.proposedState]}
                  </p>
                  <p className="text-muted-foreground text-sm leading-6">
                    {assessment.progressUpdateProposal.rationale}
                  </p>
                </div>
                {confirmedState === assessment.progressUpdateProposal.proposedState ? (
                  <Badge variant="secondary" className="gap-1">
                    <Check className="size-3" aria-hidden="true" />
                    Confirmed
                  </Badge>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() =>
                      setConfirmedState(assessment.progressUpdateProposal!.proposedState)
                    }
                  >
                    Confirm progress update
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function ProgressCard({
  title,
  label,
  body,
}: {
  title: string;
  label: string;
  body: string;
}) {
  return (
    <div className="desk-panel-muted space-y-2 p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        <Badge variant="outline" className="text-[10px]">
          {label}
        </Badge>
      </div>
      <p className="text-muted-foreground text-xs leading-5">{body}</p>
    </div>
  );
}
