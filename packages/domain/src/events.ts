export const EventName = {
  LearningResourceImported: "LearningResourceImported",
  OutcomeCandidatesGenerated: "OutcomeCandidatesGenerated",
  PrimaryOutcomeSelected: "PrimaryOutcomeSelected",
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
