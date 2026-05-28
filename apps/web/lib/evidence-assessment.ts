import type { EvidenceKind, ProgressState } from "@broadly/domain";
import { ProgressState as ProgressStates } from "@broadly/domain";
import type {
  EvidenceAssessmentOutput,
  ProgressUpdateProposal,
  RepairActivity,
  RubricPreviewItem,
  SuspectedMisconception,
} from "@broadly/ai-tasks";

export type EvidenceCoverageScope = "broad-outcome" | "narrow-concept" | "insufficient";

export interface EvidenceRubricResult {
  readonly criterion: string;
  readonly whatGoodLooksLike: string;
  readonly satisfied: boolean;
}

export interface EvidenceProgressProposal extends ProgressUpdateProposal {
  readonly proposedState: ProgressState;
  readonly requiresConfirmation: true;
}

export interface EvidenceAssessmentModel
  extends Omit<EvidenceAssessmentOutput, "evidenceCoverage" | "progressUpdateProposal"> {
  readonly kind: EvidenceKind;
  readonly submittedText: string;
  readonly rubricResults: readonly EvidenceRubricResult[];
  readonly evidenceCoverage: {
    readonly scope: EvidenceCoverageScope;
    readonly rationale: string;
  };
  readonly resourceCoverage: {
    readonly state: "seen";
    readonly rationale: string;
  };
  readonly demonstratedProgress: {
    readonly currentState: ProgressState;
    readonly rationale: string;
  };
  readonly progressUpdateProposal?: EvidenceProgressProposal;
}

export interface AssessSubmittedEvidenceInput {
  readonly primaryOutcomeLabel: string;
  readonly rubricPreview: readonly RubricPreviewItem[];
  readonly kind: EvidenceKind;
  readonly content: string;
}

export function assessSubmittedEvidence({
  primaryOutcomeLabel,
  rubricPreview,
  kind,
  content,
}: AssessSubmittedEvidenceInput): EvidenceAssessmentModel {
  const submittedText = content.trim();
  const normalized = submittedText.toLowerCase();
  const rubricResults = rubricPreview.map((item) => ({
    ...item,
    satisfied: satisfiesRubricItem(item, normalized),
  }));
  const satisfiedCount = rubricResults.filter((result) => result.satisfied).length;

  const scope = deriveCoverageScope(submittedText, rubricResults);
  const currentState =
    scope === "insufficient" ? ProgressStates.NotStarted : ProgressStates.Developing;
  const progressUpdateProposal = buildProgressProposal(
    scope,
    primaryOutcomeLabel,
    satisfiedCount,
    rubricResults.length,
  );

  const suspectedMisconceptions = deriveSuspectedMisconceptions(submittedText);
  const repairActivities = deriveRepairActivities(suspectedMisconceptions);

  return {
    kind,
    submittedText,
    assessment: buildAssessmentText(scope, primaryOutcomeLabel, satisfiedCount, rubricResults.length),
    evidenceCoverage: {
      scope,
      rationale: buildCoverageRationale(scope, primaryOutcomeLabel),
    },
    suspectedMisconceptions,
    repairActivities,
    rubricResults,
    resourceCoverage: {
      state: "seen",
      rationale:
        "Watching or reading the resource can count as coverage, but Broadly keeps that separate from learner progress until evidence is assessed.",
    },
    demonstratedProgress: {
      currentState,
      rationale:
        scope === "insufficient"
          ? "This submission does not yet show enough of the rubric to move progress."
          : "The submission shows learner work, so progress can be proposed for confirmation.",
    },
    ...(progressUpdateProposal ? { progressUpdateProposal } : {}),
  };
}

function deriveSuspectedMisconceptions(submittedText: string): SuspectedMisconception[] {
  const normalized = submittedText.toLowerCase();
  const suspects: SuspectedMisconception[] = [];

  if (
    /\bo\(n log n\)/.test(normalized) &&
    /(theta|Θ)/i.test(submittedText) &&
    !/\b(upper bound|lower bound|tight bound)\b/.test(normalized)
  ) {
    suspects.push({
      description:
        "Treats O(n log n) and Θ(n log n) as interchangeable without separating upper bound from tight bound.",
      recommendedClarification:
        "Is merge sort also Ω(n log n)? If yes, what changes about whether O or Θ fits better here?",
    });
  }

  if (
    /\b(big-?o|o\(n\))/i.test(submittedText) &&
    /(always|never|guaranteed)\b/.test(normalized) &&
    !/(worst case|average case|best case)/.test(normalized)
  ) {
    suspects.push({
      description:
        "Reads Big-O as one fixed behavior without naming the case (worst, average, best).",
      recommendedClarification:
        "Which case are you bounding here, and would the bound change for the other cases?",
    });
  }

  return suspects;
}

function deriveRepairActivities(
  suspects: readonly SuspectedMisconception[],
): RepairActivity[] {
  if (suspects.length === 0) return [];
  return suspects.map((suspect): RepairActivity => ({
    label: `Reframe: ${suspect.description.split(/[.!?]/)[0]!.trim()}`,
    rationale:
      "A short, constructive activity that turns the suspected mistake into a clearer model the learner builds themselves.",
  }));
}

function satisfiesRubricItem(item: RubricPreviewItem, normalizedText: string): boolean {
  const criterion = item.criterion.toLowerCase();
  if (criterion.includes("notation")) {
    return /\bo\(|big-o|theta|Θ|omega|Ω/i.test(normalizedText);
  }
  if (criterion.includes("original") || criterion.includes("example")) {
    return /\b(example|merge sort|binary search|quick sort|insertion sort|hash table)\b/i.test(
      normalizedText,
    );
  }
  if (criterion.includes("explanation") || criterion.includes("bound")) {
    return /\b(because|therefore|since|why|upper bound|lower bound|tight bound)\b/i.test(
      normalizedText,
    );
  }

  return item.whatGoodLooksLike
    .toLowerCase()
    .split(/\W+/)
    .filter((word) => word.length > 5)
    .some((word) => normalizedText.includes(word));
}

function deriveCoverageScope(
  submittedText: string,
  rubricResults: readonly EvidenceRubricResult[],
): EvidenceCoverageScope {
  const satisfiedCount = rubricResults.filter((result) => result.satisfied).length;
  if (satisfiedCount === rubricResults.length && submittedText.length >= 120) {
    return "broad-outcome";
  }
  if (satisfiedCount > 0 && submittedText.length >= 60) {
    return "narrow-concept";
  }
  return "insufficient";
}

function buildProgressProposal(
  scope: EvidenceCoverageScope,
  primaryOutcomeLabel: string,
  satisfiedCount: number,
  totalCount: number,
): EvidenceProgressProposal | undefined {
  if (scope === "insufficient") return undefined;

  const proposedState =
    scope === "broad-outcome" ? ProgressStates.Demonstrated : ProgressStates.Developing;
  return {
    proposedState,
    rationale:
      scope === "broad-outcome"
        ? `The evidence satisfies ${satisfiedCount}/${totalCount} rubric checks for ${primaryOutcomeLabel}, so it can support demonstrated progress.`
        : `The evidence satisfies ${satisfiedCount}/${totalCount} rubric checks, so it supports a narrower progress update before claiming the full outcome.`,
    confidenceSignal: scope === "broad-outcome" ? "high" : "medium",
    requiresConfirmation: true,
  };
}

function buildAssessmentText(
  scope: EvidenceCoverageScope,
  primaryOutcomeLabel: string,
  satisfiedCount: number,
  totalCount: number,
): string {
  if (scope === "broad-outcome") {
    return `This evidence is strong for ${primaryOutcomeLabel}: it satisfies ${satisfiedCount}/${totalCount} rubric checks and uses learner-authored reasoning.`;
  }
  if (scope === "narrow-concept") {
    return `This evidence shows useful progress toward ${primaryOutcomeLabel}, but its coverage is still narrow.`;
  }
  return `This submission does not yet provide enough learner-authored evidence for ${primaryOutcomeLabel}.`;
}

function buildCoverageRationale(
  scope: EvidenceCoverageScope,
  primaryOutcomeLabel: string,
): string {
  if (scope === "broad-outcome") {
    return `The evidence covers the main rubric dimensions for ${primaryOutcomeLabel}.`;
  }
  if (scope === "narrow-concept") {
    return `The evidence supports one part of ${primaryOutcomeLabel}, but not the whole outcome yet.`;
  }
  return "The submission is too thin to separate understanding from simple resource exposure.";
}
