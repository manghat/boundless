import type {
  AiTaskRunStore,
  ClaimedOutboxMessage,
  OutcomeCandidateProjectionStore,
} from "@broadly/db";
import type { WorkflowDispatchOutcome, WorkflowStepHandler } from "../dispatch.js";
import { createOutcomeCandidateGenerationLifecycle } from "../outcome-candidate-generation-lifecycle.js";

export interface ResourceProjectionRow {
  readonly resourceId: string;
  readonly title: string;
  readonly channelName: string;
  readonly transcriptAvailable: boolean;
  readonly transcriptText: string | null;
  readonly learnerId: string;
}

export interface ResourceProjectionLoader {
  loadByResourceId(workspaceId: string, resourceId: string): Promise<ResourceProjectionRow | null>;
}

export interface ResourceImportFollowUpDeps {
  readonly aiTaskRunStore: AiTaskRunStore;
  readonly projectionLoader: ResourceProjectionLoader;
  readonly outcomeProjectionStore: OutcomeCandidateProjectionStore;
  readonly now?: () => Date;
}

/**
 * Workflow handler for `resource-import-follow-up`. Loads the imported
 * resource projection, runs the resource-understanding AI task, then
 * generates Bloom-framed outcome candidates and updates the outcome
 * candidate projection (writing an OutcomeCandidatesGenerated event in
 * the same transaction). AI failures preserve any previously-good
 * projection so the UI keeps rendering the last successful candidates.
 */
export function createResourceImportFollowUpHandler(
  deps: ResourceImportFollowUpDeps,
): WorkflowStepHandler {
  const outcomeCandidates = createOutcomeCandidateGenerationLifecycle({
    aiTaskRunStore: deps.aiTaskRunStore,
    outcomeProjectionStore: deps.outcomeProjectionStore,
    now: deps.now,
  });

  return async (message: ClaimedOutboxMessage): Promise<WorkflowDispatchOutcome> => {
    const resourceId = typeof message.payload["resourceId"] === "string"
      ? (message.payload["resourceId"] as string)
      : null;
    if (!resourceId) {
      return {
        status: "terminal_failure",
        error: "resource-import-follow-up payload is missing resourceId",
      };
    }

    const projection = await deps.projectionLoader.loadByResourceId(
      message.workspaceId,
      resourceId,
    );
    if (!projection) {
      return {
        status: "terminal_failure",
        error: `Learning resource projection not found for ${resourceId} in workspace ${message.workspaceId}`,
      };
    }
    if (!projection.transcriptAvailable || !projection.transcriptText) {
      return {
        status: "terminal_failure",
        error: `Resource ${resourceId} has no transcript; AI follow-up cannot run`,
      };
    }

    return outcomeCandidates.generateForImportedResource(message, {
      learnerId: projection.learnerId,
      resourceId: projection.resourceId,
      title: projection.title,
      channelName: projection.channelName,
      transcriptText: projection.transcriptText,
    });
  };
}
