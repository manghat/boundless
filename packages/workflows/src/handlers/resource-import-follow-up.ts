import {
  RESOURCE_UNDERSTANDING_PROMPT_VERSION,
  RESOURCE_UNDERSTANDING_SCHEMA_VERSION,
  resourceUnderstandingTask,
  type ResourceUnderstandingOutput,
} from "@broadly/ai-tasks";
import type {
  AiTaskRunStore,
  ClaimedOutboxMessage,
} from "@broadly/db";
import type { WorkflowDispatchOutcome, WorkflowStepHandler } from "../dispatch.js";
import { executeTaskRun } from "../execute-task-run.js";

export interface ResourceProjectionRow {
  readonly resourceId: string;
  readonly title: string;
  readonly channelName: string;
  readonly transcriptAvailable: boolean;
  readonly transcriptText: string | null;
}

export interface ResourceProjectionLoader {
  loadByResourceId(workspaceId: string, resourceId: string): Promise<ResourceProjectionRow | null>;
}

export interface ResourceImportFollowUpDeps {
  readonly aiTaskRunStore: AiTaskRunStore;
  readonly projectionLoader: ResourceProjectionLoader;
}

/**
 * Workflow handler for `resource-import-follow-up`. Loads the imported
 * resource projection and runs the resource-understanding AI task through
 * the AI Task Runner. The run is persisted to ai_task_runs regardless of
 * outcome. Output handling (projection updates with concepts/segments)
 * lives in #23 — this slice only proves the runtime path end-to-end.
 */
export function createResourceImportFollowUpHandler(
  deps: ResourceImportFollowUpDeps,
): WorkflowStepHandler {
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
        error: `Resource ${resourceId} has no transcript; resource-understanding cannot run`,
      };
    }

    const result = await executeTaskRun<ResourceUnderstandingOutput>(
      {
        resourceId: projection.resourceId,
        title: projection.title,
        channelName: projection.channelName,
        transcriptText: projection.transcriptText,
      },
      {
        workspaceId: message.workspaceId,
        aggregateId: resourceId,
      },
      {
        task: resourceUnderstandingTask,
        promptVersion: RESOURCE_UNDERSTANDING_PROMPT_VERSION,
        schemaVersion: RESOURCE_UNDERSTANDING_SCHEMA_VERSION,
        store: deps.aiTaskRunStore,
      },
    );

    if (result.status === "succeeded") {
      return { status: "processed" };
    }

    // Schema failures shouldn't be retried — the model output won't suddenly
    // start matching the schema on the next attempt.
    if (result.failureClass === "schema") {
      return { status: "terminal_failure", error: result.error };
    }
    return { status: "retryable_failure", error: result.error };
  };
}

