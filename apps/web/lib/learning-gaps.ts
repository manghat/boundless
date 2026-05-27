import type {
  CoverageGapSeverity,
  LearningGapKind,
  ResourceFreshness,
  ResourceProvenance,
} from "@broadly/domain";
import type { ResourceFitOutput } from "@broadly/ai-tasks";
import type { CalibrationState } from "@/lib/calibration";

export interface LearningGap {
  readonly id: string;
  readonly kind: LearningGapKind;
  readonly title: string;
  readonly description: string;
  readonly outcomeTie: string;
  readonly severity: CoverageGapSeverity | null;
}

export interface ResourceCandidate {
  readonly id: string;
  readonly title: string;
  readonly url: string | null;
  readonly provenance: ResourceProvenance;
  readonly freshness: ResourceFreshness;
}

export interface ExplorationPocket {
  readonly id: string;
  readonly gapId: string;
  readonly gapClosureTarget: string;
  readonly resourceCriteria: readonly string[];
  readonly candidates: readonly ResourceCandidate[];
}

export interface LearningGapProjection {
  readonly gaps: readonly LearningGap[];
  readonly pockets: readonly ExplorationPocket[];
}

export interface BuildLearningGapsInput {
  readonly resourceId: string;
  readonly primaryOutcomeLabel: string;
  readonly fit: ResourceFitOutput;
  readonly calibration: CalibrationState;
  readonly candidatesByGapId?: Readonly<Record<string, readonly ResourceCandidate[]>>;
}

/**
 * Derive learner-relative Learning Gaps + Exploration Pockets from the current
 * fit projection and calibration. Resource Candidates are injected by the caller
 * — true candidate generation is future AI-task work and must carry verified
 * provenance/freshness, not an implied-fresh placeholder.
 */
export function buildLearningGaps(
  input: BuildLearningGapsInput,
): LearningGapProjection {
  const { resourceId, primaryOutcomeLabel, fit, calibration } = input;
  const candidatesByGapId = input.candidatesByGapId ?? {};
  const gaps: LearningGap[] = [];

  if (calibration.familiarity === "new" && calibration.priorApplication === "none") {
    gaps.push({
      id: `${resourceId}:gap:prerequisite:foundations`,
      kind: "prerequisite",
      title: `Foundations for ${primaryOutcomeLabel}`,
      description:
        "You're new to this outcome and haven't applied it before, so we need a foundation pass before the rest will land.",
      outcomeTie: `Without these prerequisites, the steps that reach "${primaryOutcomeLabel}" won't have anywhere to attach.`,
      severity: "moderate",
    });
  }

  fit.coverageGaps.forEach((gap, index) => {
    gaps.push({
      id: `${resourceId}:gap:coverage:${index}`,
      kind: "coverage",
      title: `Coverage gap — ${gap.description.split(/[.—–-]/)[0]!.trim()}`,
      description: gap.description,
      outcomeTie: `This resource leaves this slice uncovered, so the path to "${primaryOutcomeLabel}" stays incomplete until it's closed.`,
      severity: gap.severity,
    });
  });

  if (calibration.intendedUse === "project") {
    gaps.push({
      id: `${resourceId}:gap:transfer:project`,
      kind: "transfer",
      title: "Transfer to your project",
      description:
        "You're learning this for a concrete project, but the resource explains the moves without anchoring them to your context.",
      outcomeTie: `"${primaryOutcomeLabel}" only matters here once it survives contact with the project you brought in.`,
      severity: "moderate",
    });
  }

  gaps.push({
    id: `${resourceId}:gap:evidence:demonstrate`,
    kind: "evidence",
    title: "Demonstrate the outcome",
    description:
      "Watching alone doesn't show whether you can do this — you need an evidence artifact you produced yourself.",
    outcomeTie: `Demonstrated progress on "${primaryOutcomeLabel}" requires evidence you generated, not consumption.`,
    severity: null,
  });

  if (
    fit.wholeResourceFit.verdict !== "high" &&
    fit.wholeResourceFit.salvageNote !== null
  ) {
    gaps.push({
      id: `${resourceId}:gap:next-level:beyond-resource`,
      kind: "next-level",
      title: "Step beyond this resource",
      description: fit.wholeResourceFit.salvageNote,
      outcomeTie: `This resource stops short of "${primaryOutcomeLabel}" — the next step has to come from somewhere else.`,
      severity: fit.wholeResourceFit.verdict === "low" ? "significant" : "moderate",
    });
  }

  const pockets = gaps.map((gap): ExplorationPocket => ({
    id: `${gap.id}:pocket`,
    gapId: gap.id,
    gapClosureTarget: gapClosureTargetFor(gap, primaryOutcomeLabel),
    resourceCriteria: resourceCriteriaFor(gap.kind),
    candidates: candidatesByGapId[gap.id] ?? [],
  }));

  return { gaps, pockets };
}

function gapClosureTargetFor(gap: LearningGap, outcomeLabel: string): string {
  switch (gap.kind) {
    case "prerequisite":
      return `Reach a working grasp of the prerequisites before re-entering "${outcomeLabel}".`;
    case "coverage":
      return `Cover the missing slice well enough to keep moving on "${outcomeLabel}".`;
    case "transfer":
      return `Reapply the moves in your own project context, not just the resource's examples.`;
    case "evidence":
      return `Produce a learner-authored artifact that shows "${outcomeLabel}" in action.`;
    case "next-level":
      return `Take one concrete step past where this resource ended.`;
  }
}

function resourceCriteriaFor(kind: LearningGapKind): readonly string[] {
  switch (kind) {
    case "prerequisite":
      return [
        "Builds the underlying vocabulary, not the outcome itself",
        "Short enough to slot in before the main resource",
        "Worked examples over pure definitions",
      ];
    case "coverage":
      return [
        "Addresses the specific slice the current resource skipped",
        "Same depth level — neither shallower nor a full re-teach",
        "Includes worked practice, not lecture-only",
      ];
    case "transfer":
      return [
        "Mirrors the learner's project domain or constraints",
        "Forces an applied decision, not pattern recall",
        "Provides feedback on the applied attempt",
      ];
    case "evidence":
      return [
        "An evidence prompt, not another explainer",
        "Generates an artifact the learner can re-read later",
        "Prompts a rationale, not just a final answer",
      ];
    case "next-level":
      return [
        "Picks up where this resource stops short",
        "Pushes one Bloom level past the current outcome",
        "Surfaces named open questions the learner can chase",
      ];
  }
}
