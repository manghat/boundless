import {
  RESOURCE_FIT_PROMPT_VERSION,
  RESOURCE_FIT_SCHEMA_VERSION,
  resourceFitTask,
  type ResourceFitOutput,
} from "@broadly/ai-tasks";
import { ActorType } from "@broadly/domain";
import type {
  AiTaskRunStore,
  ClaimedOutboxMessage,
  ResourceFitProjectionStore,
} from "@broadly/db";
import type { WorkflowDispatchOutcome, WorkflowStepHandler } from "../dispatch.js";
import { executeTaskRun } from "../execute-task-run.js";
import type { ResourceProjectionLoader } from "./resource-import-follow-up.js";

/**
 * Supplies resource-understanding output (scope + candidate segments) to
 * the fit handler. In production this calls executeTaskRun against
 * resourceUnderstandingTask; in tests it stubs the response directly so
 * the fit pipeline can be exercised without a second AI dependency.
 */
export interface ResourceUnderstandingProvider {
  (input: {
    workspaceId: string;
    resourceId: string;
    title: string;
    channelName: string;
    transcriptText: string;
    aggregateId: string;
  }): Promise<{
    readonly scope: string;
    readonly candidateSegments: ReadonlyArray<{
      readonly startSeconds: number;
      readonly endSeconds: number;
      readonly summary: string;
      readonly confidenceSignal: "low" | "medium" | "high";
    }>;
  }>;
}

export interface ResourceFitComputationDeps {
  readonly aiTaskRunStore: AiTaskRunStore;
  readonly projectionLoader: ResourceProjectionLoader;
  readonly fitProjectionStore: ResourceFitProjectionStore;
  readonly understandingProvider: ResourceUnderstandingProvider;
  readonly now?: () => Date;
  // For tests: inject the underlying runTask so we don't call the SDK.
  readonly runner?: Parameters<typeof executeTaskRun>[2]["runner"];
}

export function createResourceFitComputationHandler(
  deps: ResourceFitComputationDeps,
): WorkflowStepHandler {
  const now = deps.now ?? (() => new Date());

  return async (message: ClaimedOutboxMessage): Promise<WorkflowDispatchOutcome> => {
    const resourceId =
      typeof message.payload["resourceId"] === "string"
        ? (message.payload["resourceId"] as string)
        : null;
    const outcomeId =
      typeof message.payload["outcomeId"] === "string"
        ? (message.payload["outcomeId"] as string)
        : null;
    if (!resourceId) {
      return {
        status: "terminal_failure",
        error: "resource-fit-computation payload is missing resourceId",
      };
    }
    if (!outcomeId) {
      return {
        status: "terminal_failure",
        error: "resource-fit-computation payload is missing outcomeId",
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
        error: `Resource ${resourceId} has no transcript; fit computation cannot run`,
      };
    }

    const fitRow = await deps.fitProjectionStore.loadByKey(
      message.workspaceId,
      resourceId,
      outcomeId,
    );
    if (!fitRow) {
      return {
        status: "terminal_failure",
        error: `Resource fit projection row not found for ${resourceId}/${outcomeId} in workspace ${message.workspaceId}`,
      };
    }

    const workflowCtx = {
      learnerId: projection.learnerId,
      workspaceId: message.workspaceId,
      sessionId: `worker:${message.outboxId}`,
      actorType: ActorType.System,
    };

    const understanding = await deps.understandingProvider({
      workspaceId: message.workspaceId,
      resourceId: projection.resourceId,
      title: projection.title,
      channelName: projection.channelName,
      transcriptText: projection.transcriptText,
      aggregateId: resourceId,
    });

    const fit = await executeTaskRun<ResourceFitOutput>(
      {
        resourceTitle: projection.title,
        resourceScope: understanding.scope,
        transcriptText: projection.transcriptText,
        candidateSegments: understanding.candidateSegments,
        primaryOutcome: {
          label: fitRow.outcome.label,
          bloomLevel: fitRow.outcome.bloomLevel,
          rationale: fitRow.outcome.rationale,
        },
        calibration: fitRow.calibrationSnapshot,
      },
      { workspaceId: message.workspaceId, aggregateId: resourceId },
      {
        task: resourceFitTask,
        promptVersion: RESOURCE_FIT_PROMPT_VERSION,
        schemaVersion: RESOURCE_FIT_SCHEMA_VERSION,
        store: deps.aiTaskRunStore,
        ...(deps.runner ? { runner: deps.runner } : {}),
      },
    );

    if (fit.status === "failed") {
      await deps.fitProjectionStore.markFailed(
        workflowCtx,
        resourceId,
        outcomeId,
        `resource-fit failed: ${fit.error}`,
        now(),
      );
      return fit.failureClass === "schema"
        ? { status: "terminal_failure", error: fit.error }
        : { status: "retryable_failure", error: fit.error };
    }

    await deps.fitProjectionStore.markComputed(
      workflowCtx,
      resourceId,
      outcomeId,
      fit.output as unknown as Record<string, unknown>,
      now(),
    );

    return { status: "processed" };
  };
}
