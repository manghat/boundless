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

export const MisconceptionState = {
  ReadyToExplore: "ready-to-explore",
  InMotion: "in-motion",
  Reframed: "reframed",
  Resolved: "resolved",
} as const;

export type MisconceptionState =
  (typeof MisconceptionState)[keyof typeof MisconceptionState];

export function isValidMisconceptionState(
  value: unknown,
): value is MisconceptionState {
  return Object.values(MisconceptionState).includes(value as MisconceptionState);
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

export const ResourceProvenanceSource = {
  LearnerImport: "learner-import",
  CuratedLibrary: "curated-library",
  AgentSuggestion: "agent-suggestion",
  ExternalSearch: "external-search",
} as const;

export type ResourceProvenanceSource =
  (typeof ResourceProvenanceSource)[keyof typeof ResourceProvenanceSource];

export function isValidResourceProvenanceSource(
  value: unknown,
): value is ResourceProvenanceSource {
  return Object.values(ResourceProvenanceSource).includes(
    value as ResourceProvenanceSource,
  );
}

export interface ResourceProvenance {
  readonly source: ResourceProvenanceSource;
  readonly attribution: string;
  readonly sourceUrl: string | null;
}

export const ResourceFreshnessStatus = {
  Verified: "verified",
  Unverified: "unverified",
  Stale: "stale",
} as const;

export type ResourceFreshnessStatus =
  (typeof ResourceFreshnessStatus)[keyof typeof ResourceFreshnessStatus];

export function isValidResourceFreshnessStatus(
  value: unknown,
): value is ResourceFreshnessStatus {
  return Object.values(ResourceFreshnessStatus).includes(
    value as ResourceFreshnessStatus,
  );
}

export interface ResourceFreshness {
  readonly status: ResourceFreshnessStatus;
  readonly lastVerifiedAt: string | null;
  readonly note: string;
}
