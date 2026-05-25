import type { BloomLevel, OutcomeCandidateGenerationOutput } from "@broadly/ai-tasks";

export type OutcomeCandidateStatus = "supported" | "partial" | "extension";

export type OutcomeSelectionCandidate = {
  id: string;
  label: string;
  bloomLevel: BloomLevel;
  status: OutcomeCandidateStatus;
  rationale: string;
};

export type OutcomeSelectionGroup = {
  bloomLevel: BloomLevel;
  candidates: OutcomeSelectionCandidate[];
};

export type OutcomeSelectionModel = {
  groups: OutcomeSelectionGroup[];
};

export type SelectedLearningOutcome = {
  candidateId: string;
  label: string;
  originalLabel?: string;
  bloomLevel: BloomLevel;
};

export type OutcomeSelectionState = {
  candidates: OutcomeSelectionCandidate[];
  primaryOutcome: SelectedLearningOutcome | null;
  secondaryOutcomes: SelectedLearningOutcome[];
};

const BLOOM_ORDER: BloomLevel[] = [
  "remember",
  "understand",
  "apply",
  "analyze",
  "evaluate",
  "create",
];

export function buildOutcomeSelectionModel(
  output: OutcomeCandidateGenerationOutput
): OutcomeSelectionModel {
  const candidates: OutcomeSelectionCandidate[] = [
    ...output.supported.map((candidate, index) => ({
      id: `supported-${index}`,
      label: candidate.label,
      bloomLevel: candidate.bloomLevel,
      status: "supported" as const,
      rationale: candidate.rationale,
    })),
    ...output.partial.map((candidate, index) => ({
      id: `partial-${index}`,
      label: candidate.label,
      bloomLevel: candidate.bloomLevel,
      status: "partial" as const,
      rationale: `${candidate.rationale} Gap: ${candidate.coverageGap}`,
    })),
    ...output.extension.map((candidate, index) => ({
      id: `extension-${index}`,
      label: candidate.label,
      bloomLevel: candidate.bloomLevel,
      status: "extension" as const,
      rationale: candidate.coverageGap,
    })),
  ];

  return {
    groups: BLOOM_ORDER.map((bloomLevel) => ({
      bloomLevel,
      candidates: candidates.filter((candidate) => candidate.bloomLevel === bloomLevel),
    })).filter((group) => group.candidates.length > 0),
  };
}

export function buildOutcomeSelectionState(model: OutcomeSelectionModel): OutcomeSelectionState {
  return {
    candidates: model.groups.flatMap((group) => group.candidates),
    primaryOutcome: null,
    secondaryOutcomes: [],
  };
}

export function selectPrimaryOutcome(
  state: OutcomeSelectionState,
  primaryCandidateId: string,
  secondaryCandidateIds: string[] = [],
  options: { refinedLabel?: string } = {}
): OutcomeSelectionState {
  const primaryCandidate = findCandidate(state, primaryCandidateId);

  return {
    ...state,
    primaryOutcome: toSelectedLearningOutcome(primaryCandidate, options.refinedLabel),
    secondaryOutcomes: secondaryCandidateIds
      .filter((candidateId) => candidateId !== primaryCandidateId)
      .map((candidateId) => toSelectedLearningOutcome(findCandidate(state, candidateId))),
  };
}

export function saveSecondaryOutcomes(
  state: OutcomeSelectionState,
  secondaryCandidateIds: string[]
): OutcomeSelectionState {
  return {
    ...state,
    secondaryOutcomes: secondaryCandidateIds
      .filter((candidateId) => candidateId !== state.primaryOutcome?.candidateId)
      .map((candidateId) => toSelectedLearningOutcome(findCandidate(state, candidateId))),
  };
}

function findCandidate(
  state: OutcomeSelectionState,
  candidateId: string
): OutcomeSelectionCandidate {
  const candidate = state.candidates.find((item) => item.id === candidateId);
  if (!candidate) {
    throw new Error(`Unknown Outcome Candidate: ${candidateId}`);
  }
  return candidate;
}

function toSelectedLearningOutcome(
  candidate: OutcomeSelectionCandidate,
  refinedLabel?: string
): SelectedLearningOutcome {
  const label = refinedLabel?.trim() || candidate.label;

  return {
    candidateId: candidate.id,
    label,
    ...(label !== candidate.label ? { originalLabel: candidate.label } : {}),
    bloomLevel: candidate.bloomLevel,
  };
}
