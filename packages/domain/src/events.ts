export const EventName = {
  LearningResourceImported: "LearningResourceImported",
  OutcomeCandidatesGenerated: "OutcomeCandidatesGenerated",
  PrimaryOutcomeSelected: "PrimaryOutcomeSelected",
  LearningOutcomeOpened: "LearningOutcomeOpened",
  LearningOutcomeRefined: "LearningOutcomeRefined",
  LearningResourceAttached: "LearningResourceAttached",
  LearnerCalibrationCompleted: "LearnerCalibrationCompleted",
  ResourceFitRequested: "ResourceFitRequested",
  ResourceFitComputed: "ResourceFitComputed",
  LearningQueueUpdated: "LearningQueueUpdated",
  LearningEvidenceSubmitted: "LearningEvidenceSubmitted",
  EvidenceAssessed: "EvidenceAssessed",
  ProgressUpdateProposed: "ProgressUpdateProposed",
  ProgressUpdateAccepted: "ProgressUpdateAccepted",
} as const;

export type EventName = (typeof EventName)[keyof typeof EventName];
