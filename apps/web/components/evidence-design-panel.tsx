"use client";

import React, { useState } from "react";
import { FileText, Hammer, MessageCircle, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { EvidenceDesignOutput } from "@broadly/ai-tasks";

type EvidenceOption = "reflection" | "conversation" | "creation";

const OPTION_LABEL: Record<EvidenceOption, string> = {
  reflection: "Reflection",
  conversation: "Conversation",
  creation: "Creation",
};

const OPTION_ICON = {
  reflection: FileText,
  conversation: MessageCircle,
  creation: Hammer,
} satisfies Record<EvidenceOption, typeof FileText>;

export function EvidenceDesignPanel({
  design,
  primaryOutcomeLabel,
}: {
  design: EvidenceDesignOutput;
  primaryOutcomeLabel: string;
}) {
  const [selectedOption, setSelectedOption] = useState<EvidenceOption>("reflection");
  const SelectedIcon = OPTION_ICON[selectedOption];

  return (
    <section className="space-y-4" aria-labelledby="evidence-design-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 id="evidence-design-title" className="text-lg font-semibold">
            Evidence Design
          </h2>
          <p className="text-muted-foreground text-sm leading-6">
            Lightweight ways to prove progress on {primaryOutcomeLabel}.
          </p>
        </div>
        <Badge variant="secondary" className="gap-1 text-xs">
          <ShieldCheck className="size-3" aria-hidden="true" />
          Rubric preview
        </Badge>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <div className="desk-panel-muted space-y-3 p-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold">What strong evidence should show</h3>
            <span className="text-muted-foreground text-xs">
              {design.rubricPreview.length} checks
            </span>
          </div>
          <ul className="space-y-3">
            {design.rubricPreview.map((item) => (
              <li key={item.criterion} className="space-y-1">
                <p className="text-sm font-medium">{item.criterion}</p>
                <p className="text-muted-foreground text-xs leading-5">
                  {item.whatGoodLooksLike}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <div
            className="inline-flex rounded-md border border-border/70 bg-background p-1"
            role="tablist"
            aria-label="Evidence options"
          >
            {(["reflection", "conversation", "creation"] as const).map((option) => {
              const Icon = OPTION_ICON[option];
              const selected = selectedOption === option;
              return (
                <Button
                  key={option}
                  type="button"
                  size="sm"
                  variant={selected ? "secondary" : "ghost"}
                  className="h-8 gap-1.5 px-2 text-xs"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedOption(option)}
                >
                  <Icon className="size-3.5" aria-hidden="true" />
                  {OPTION_LABEL[option]}
                </Button>
              );
            })}
          </div>

          <div className="desk-panel-muted min-h-52 space-y-3 p-4" role="tabpanel">
            <div className="flex items-center gap-2">
              <span className="bg-background grid size-8 place-items-center rounded-md border border-border/70">
                <SelectedIcon className="size-4" aria-hidden="true" />
              </span>
              <h3 className="text-sm font-semibold">{OPTION_LABEL[selectedOption]} option</h3>
            </div>
            <EvidenceOptionBody design={design} selectedOption={selectedOption} />
          </div>
        </div>
      </div>
    </section>
  );
}

function EvidenceOptionBody({
  design,
  selectedOption,
}: {
  design: EvidenceDesignOutput;
  selectedOption: EvidenceOption;
}) {
  if (selectedOption === "reflection") {
    return <p className="text-sm leading-6">{design.reflectionPrompt}</p>;
  }

  if (selectedOption === "conversation") {
    return (
      <ol className="space-y-3">
        {design.evidenceConversationPlan.turns.map((turn, index) => (
          <li key={`${turn.prompt}:${index}`} className="space-y-1">
            <p className="text-sm font-medium">
              {index + 1}. {turn.prompt}
            </p>
            <p className="text-muted-foreground text-xs leading-5">{turn.purpose}</p>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm leading-6">{design.creationChallenge.description}</p>
      <div className="rounded-md border border-border/70 bg-background/70 p-3">
        <p className="text-muted-foreground text-xs leading-5">
          {design.creationChallenge.payoff}
        </p>
      </div>
    </div>
  );
}
