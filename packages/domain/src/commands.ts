export const CommandName = {
  ImportLearningResource: "ImportLearningResource",
  SelectPrimaryOutcome: "SelectPrimaryOutcome",
  CompleteLearnerCalibration: "CompleteLearnerCalibration",
  RefineOutcome: "RefineOutcome",
  SubmitLearningEvidence: "SubmitLearningEvidence",
  AcceptProgressUpdate: "AcceptProgressUpdate",
  ConfirmMapRefinement: "ConfirmMapRefinement",
} as const;

export type CommandName = (typeof CommandName)[keyof typeof CommandName];
