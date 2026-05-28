export const ResourceAttachmentState = {
  PendingAnalysis: "pending-analysis",
  Ready: "ready",
  AnalysisFailed: "analysis-failed",
} as const;

export type ResourceAttachmentState =
  (typeof ResourceAttachmentState)[keyof typeof ResourceAttachmentState];

export function isValidResourceAttachmentState(
  value: unknown,
): value is ResourceAttachmentState {
  return Object.values(ResourceAttachmentState).includes(
    value as ResourceAttachmentState,
  );
}

export interface OpenedLearningOutcome {
  readonly openedOutcomeId: string;
  readonly workspaceId: string;
  readonly learnerId: string;
  readonly selectedOutcomeId: string;
  readonly label: string;
  readonly bloomLevel: string;
  readonly rationale: string;
  readonly refinedLabel: string | null;
  readonly openedAt: string;
  readonly updatedAt: string;
}

export interface ResourceAttachment {
  readonly workspaceId: string;
  readonly openedOutcomeId: string;
  readonly resourceId: string;
  readonly learnerId: string;
  readonly state: ResourceAttachmentState;
  readonly failureMessage: string | null;
  readonly attachedAt: string;
  readonly updatedAt: string;
}
