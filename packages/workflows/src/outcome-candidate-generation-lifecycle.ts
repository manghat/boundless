import { ActorType } from "@broadly/domain";
import type {
  AiTaskRunStore,
  ClaimedOutboxMessage,
  OutcomeCandidateProjectionStore,
} from "@broadly/db";
import type { WorkflowDispatchOutcome } from "./dispatch.js";
import {
  runOutcomeCandidateGeneration,
  runResourceUnderstanding,
  type LearningResourceForAiTasks,
} from "./learning-ai-tasks.js";

export interface ImportedResourceForOutcomeCandidates extends LearningResourceForAiTasks {
  readonly learnerId: string;
}

export interface OutcomeCandidateGenerationLifecycleDeps {
  readonly aiTaskRunStore: AiTaskRunStore;
  readonly outcomeProjectionStore: OutcomeCandidateProjectionStore;
  readonly now?: () => Date;
}

export function createOutcomeCandidateGenerationLifecycle(
  deps: OutcomeCandidateGenerationLifecycleDeps,
) {
  const now = deps.now ?? (() => new Date());

  return {
    generateForImportedResource,
  };

  async function generateForImportedResource(
    message: ClaimedOutboxMessage,
    resource: ImportedResourceForOutcomeCandidates,
  ): Promise<WorkflowDispatchOutcome> {
    const workflowCtx = {
      learnerId: resource.learnerId,
      workspaceId: message.workspaceId,
      sessionId: `worker:${message.outboxId}`,
      actorType: ActorType.System,
    };
    const taskCtx = { workspaceId: message.workspaceId, aggregateId: resource.resourceId };

    const understanding = await runResourceUnderstanding(resource, taskCtx, {
      store: deps.aiTaskRunStore,
    });

    if (understanding.status === "failed") {
      await deps.outcomeProjectionStore.recordFailed(
        workflowCtx,
        resource.resourceId,
        `resource-understanding failed: ${understanding.error}`,
        now(),
      );
      return taskFailureOutcome(understanding.failureClass, understanding.error);
    }

    const candidates = await runOutcomeCandidateGeneration(
      resource,
      understanding.output,
      taskCtx,
      { store: deps.aiTaskRunStore },
    );

    if (candidates.status === "failed") {
      await deps.outcomeProjectionStore.recordFailed(
        workflowCtx,
        resource.resourceId,
        `outcome-candidate-generation failed: ${candidates.error}`,
        now(),
      );
      return taskFailureOutcome(candidates.failureClass, candidates.error);
    }

    await deps.outcomeProjectionStore.recordGenerated(
      workflowCtx,
      resource.resourceId,
      candidates.output as unknown as Record<string, unknown>,
      now(),
    );

    return { status: "processed" };
  }
}

function taskFailureOutcome(
  failureClass: string,
  error: string,
): WorkflowDispatchOutcome {
  return failureClass === "schema"
    ? { status: "terminal_failure", error }
    : { status: "retryable_failure", error };
}
