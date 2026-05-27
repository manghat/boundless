import type {
  BloomLevel,
  EvidenceDesignOutput,
  ResourceFitOutput,
} from "@broadly/ai-tasks";
import type { LearningQueueItem } from "@/lib/learning-queue";

interface BuildEvidenceDesignInput {
  readonly primaryOutcomeLabel: string;
  readonly bloomLevel: BloomLevel;
  readonly fit: ResourceFitOutput;
}

interface BuildEvidenceQueueItemsInput {
  readonly resourceId: string;
  readonly design: EvidenceDesignOutput;
}

const BLOOM_DEMONSTRATION: Record<BloomLevel, string> = {
  remember: "Recall-level demonstration",
  understand: "Understand-level explanation",
  apply: "Apply-level demonstration",
  analyze: "Analyze-level reasoning",
  evaluate: "Evaluate-level judgment",
  create: "Create-level artifact",
};

export function buildEvidenceDesign({
  primaryOutcomeLabel,
  bloomLevel,
  fit,
}: BuildEvidenceDesignInput): EvidenceDesignOutput {
  const gapFocus =
    fit.coverageGaps[0]?.description ??
    "the most important gap left after using this resource";
  const outcome = sentenceCase(primaryOutcomeLabel);
  const bloomDemonstration = BLOOM_DEMONSTRATION[bloomLevel];

  return {
    rubricPreview: [
      {
        criterion: bloomDemonstration,
        whatGoodLooksLike: `Shows you can ${primaryOutcomeLabel} without only repeating the resource.`,
      },
      {
        criterion: "Gap coverage",
        whatGoodLooksLike: `Directly addresses this visible Learning Gap: ${gapFocus}`,
      },
      {
        criterion: "Learner-owned explanation",
        whatGoodLooksLike:
          "Uses your own example, tradeoff, or artifact so the evidence proves understanding rather than recall.",
      },
    ],
    reflectionPrompt: `Write a short reflection that shows how you would ${primaryOutcomeLabel}. Include one example in your own words, then explain how you would handle this gap: ${gapFocus}`,
    evidenceConversationPlan: {
      turns: [
        {
          prompt: `In your own words, what would it mean to ${primaryOutcomeLabel}?`,
          purpose: `Check whether the selected ${bloomLevel} outcome is clear before assessing evidence.`,
        },
        {
          prompt: `How would you handle this Learning Gap: ${gapFocus}`,
          purpose: "Probe whether the evidence covers the unresolved gap instead of only the strongest resource segment.",
        },
        {
          prompt:
            "What example, decision, or artifact would convince you that you can use this outside the original resource?",
          purpose: "Separate Resource Coverage from Demonstrated Progress.",
        },
      ],
    },
    creationChallenge: {
      description: `Create a small proof-of-learning artifact for: ${outcome}. It can be a worked example, annotated plan, tiny explainer, diagram, or decision note, as long as it shows the outcome in action and names how it handles the main gap.`,
      payoff:
        "You get a concrete proof point for the map, not just a watched-resource checkmark.",
    },
  };
}

export function buildEvidenceQueueItems({
  resourceId,
  design,
}: BuildEvidenceQueueItemsInput): LearningQueueItem[] {
  return [
    {
      id: `${resourceId}:evidence:reflection`,
      kind: "evidence",
      label: "Write a reflection note",
      summary: design.reflectionPrompt,
      rationale: "A short written explanation can show what you understand in your own words.",
      confidence: "medium",
      status: "ready",
    },
    {
      id: `${resourceId}:evidence:conversation`,
      kind: "evidence",
      label: "Try an evidence conversation",
      summary:
        design.evidenceConversationPlan.turns[0]?.prompt ??
        "Talk through the outcome with guided prompts.",
      rationale: "A guided conversation can reveal partial understanding before it becomes a progress claim.",
      confidence: "medium",
      status: "ready",
    },
    {
      id: `${resourceId}:evidence:creation`,
      kind: "evidence",
      label: "Start a creation challenge",
      summary: design.creationChallenge.description,
      rationale: design.creationChallenge.payoff,
      confidence: "medium",
      status: "ready",
    },
  ];
}

function sentenceCase(value: string): string {
  return value.length === 0 ? value : `${value[0]!.toUpperCase()}${value.slice(1)}`;
}
