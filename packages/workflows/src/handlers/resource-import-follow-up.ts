import {
  RESOURCE_UNDERSTANDING_PROMPT_VERSION,
  RESOURCE_UNDERSTANDING_SCHEMA_VERSION,
  OUTCOME_CANDIDATE_GENERATION_PROMPT_VERSION,
  OUTCOME_CANDIDATE_GENERATION_SCHEMA_VERSION,
  resourceUnderstandingTask,
  outcomeCandidateGenerationTask,
  type ResourceUnderstandingOutput,
  type OutcomeCandidateGenerationOutput,
} from "@broadly/ai-tasks";
import { ActorType } from "@broadly/domain";
import type {
  AiTaskRunStore,
  ClaimedOutboxMessage,
  OutcomeCandidateProjectionStore,
} from "@broadly/db";
import type { WorkflowDispatchOutcome, WorkflowStepHandler } from "../dispatch.js";
import { executeTaskRun } from "../execute-task-run.js";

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
  const now = deps.now ?? (() => new Date());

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

    const workflowCtx = {
      learnerId: projection.learnerId,
      workspaceId: message.workspaceId,
      // System actor — this is worker-initiated, not learner-initiated.
      sessionId: `worker:${message.outboxId}`,
      actorType: ActorType.System,
    };

    // Step 1: Resource Understanding.
    const understanding = await executeTaskRun<ResourceUnderstandingOutput>(
      {
        resourceId: projection.resourceId,
        title: projection.title,
        channelName: projection.channelName,
        transcriptText: projection.transcriptText,
      },
      { workspaceId: message.workspaceId, aggregateId: resourceId },
      {
        task: resourceUnderstandingTask,
        promptVersion: RESOURCE_UNDERSTANDING_PROMPT_VERSION,
        schemaVersion: RESOURCE_UNDERSTANDING_SCHEMA_VERSION,
        store: deps.aiTaskRunStore,
      },
    );

    if (understanding.status === "failed") {
      // Record the failure on the outcome projection so the UI can show a
      // pending/retry state without crashing.
      await deps.outcomeProjectionStore.recordFailed(
        workflowCtx,
        resourceId,
        `resource-understanding failed: ${understanding.error}`,
        now(),
      );
      return understanding.failureClass === "schema"
        ? { status: "terminal_failure", error: understanding.error }
        : { status: "retryable_failure", error: understanding.error };
    }

    // Step 2: Outcome Candidate Generation, conditioned on the understanding.
    const candidates = await executeTaskRun<OutcomeCandidateGenerationOutput>(
      {
        resourceId: projection.resourceId,
        title: projection.title,
        channelName: projection.channelName,
        transcriptText: projection.transcriptText,
        resourceScope: understanding.output.scope,
        resourceConcepts: understanding.output.concepts,
      },
      { workspaceId: message.workspaceId, aggregateId: resourceId },
      {
        task: outcomeCandidateGenerationTask,
        promptVersion: OUTCOME_CANDIDATE_GENERATION_PROMPT_VERSION,
        schemaVersion: OUTCOME_CANDIDATE_GENERATION_SCHEMA_VERSION,
        store: deps.aiTaskRunStore,
      },
    );

    if (candidates.status === "failed") {
      await deps.outcomeProjectionStore.recordFailed(
        workflowCtx,
        resourceId,
        `outcome-candidate-generation failed: ${candidates.error}`,
        now(),
      );
      return candidates.failureClass === "schema"
        ? { status: "terminal_failure", error: candidates.error }
        : { status: "retryable_failure", error: candidates.error };
    }

    // Write OutcomeCandidatesGenerated event + bump projection version
    // transactionally inside the store.
    await deps.outcomeProjectionStore.recordGenerated(
      workflowCtx,
      resourceId,
      candidates.output as unknown as Record<string, unknown>,
      now(),
    );

    return { status: "processed" };
  };
}
