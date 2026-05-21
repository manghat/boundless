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
