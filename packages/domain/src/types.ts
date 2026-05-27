export const ProgressState = {
  NotStarted: "not-started",
  Exploring: "exploring",
  Developing: "developing",
  Demonstrated: "demonstrated",
} as const;

export type ProgressState = (typeof ProgressState)[keyof typeof ProgressState];

export function isValidProgressState(value: unknown): value is ProgressState {
  return Object.values(ProgressState).includes(value as ProgressState);
}

export const LearningGapKind = {
  Prerequisite: "prerequisite",
  Coverage: "coverage",
  Transfer: "transfer",
  Evidence: "evidence",
  NextLevel: "next-level",
} as const;

export type LearningGapKind = (typeof LearningGapKind)[keyof typeof LearningGapKind];

export function isValidLearningGapKind(value: unknown): value is LearningGapKind {
  return Object.values(LearningGapKind).includes(value as LearningGapKind);
}

export const EvidenceKind = {
  ReflectionNote: "reflection-note",
  EvidenceConversation: "evidence-conversation",
  CreationArtifact: "creation-artifact",
} as const;

export type EvidenceKind = (typeof EvidenceKind)[keyof typeof EvidenceKind];

export function isValidEvidenceKind(value: unknown): value is EvidenceKind {
  return Object.values(EvidenceKind).includes(value as EvidenceKind);
}

export const FitVerdict = {
  High: "high",
  Partial: "partial",
  Low: "low",
} as const;

export type FitVerdict = (typeof FitVerdict)[keyof typeof FitVerdict];

export function isValidFitVerdict(value: unknown): value is FitVerdict {
  return Object.values(FitVerdict).includes(value as FitVerdict);
}

export const SegmentFit = {
  High: "high",
  Partial: "partial",
  Skip: "skip",
} as const;

export type SegmentFit = (typeof SegmentFit)[keyof typeof SegmentFit];

export function isValidSegmentFit(value: unknown): value is SegmentFit {
  return Object.values(SegmentFit).includes(value as SegmentFit);
}

export const CoverageGapSeverity = {
  Minor: "minor",
  Moderate: "moderate",
  Significant: "significant",
} as const;

export type CoverageGapSeverity =
  (typeof CoverageGapSeverity)[keyof typeof CoverageGapSeverity];

export function isValidCoverageGapSeverity(
  value: unknown,
): value is CoverageGapSeverity {
  return Object.values(CoverageGapSeverity).includes(
    value as CoverageGapSeverity,
  );
}
