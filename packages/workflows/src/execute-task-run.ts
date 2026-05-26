import { z } from "zod";
import {
  DEFAULT_MODEL_ID,
  TaskRunError,
  runTask,
  type TaskDefinition,
  type TaskRunResult,
} from "@broadly/ai-tasks";
import {
  FailureClass,
  ValidationStatus,
  type AiTaskRunRecord,
  type AiTaskRunStore,
} from "@broadly/db";
import { startTaskSpan, redactionSafe } from "@broadly/observability";

export interface ExecuteTaskRunContext {
  readonly workspaceId?: string;
  readonly learnerId?: string;
  readonly aggregateId?: string;
}

export interface ExecuteTaskRunDeps<TOutput> {
  readonly task: TaskDefinition<TOutput>;
  readonly promptVersion: string;
  readonly schemaVersion: string;
  readonly store: AiTaskRunStore;
  readonly modelId?: string;
  readonly now?: () => Date;
  // For tests: dependency-inject runTask so we don't call the SDK.
  readonly runner?: typeof runTask;
}

export type ExecuteTaskRunResult<TOutput> =
  | {
      readonly status: "succeeded";
      readonly output: TOutput;
      readonly run: AiTaskRunRecord;
    }
  | {
      readonly status: "failed";
      readonly failureClass: FailureClass;
      readonly error: string;
      readonly run: AiTaskRunRecord;
    };

/**
 * Run a named AI task through the AI Task Runner abstraction. Persists a
 * task-run ledger row on every outcome (success OR failure) and emits an
 * OpenTelemetry-shaped span with redaction-safe attributes. The caller
 * receives validated structured output on success or a typed failure
 * class on failure; provider/model selection stays behind the runner.
 */
export async function executeTaskRun<TOutput>(
  input: Record<string, unknown>,
  ctx: ExecuteTaskRunContext,
  deps: ExecuteTaskRunDeps<TOutput>,
): Promise<ExecuteTaskRunResult<TOutput>> {
  const now = deps.now ?? (() => new Date());
  const modelId = deps.modelId ?? DEFAULT_MODEL_ID;
  const runner = deps.runner ?? runTask;

  const span = startTaskSpan(`ai.task.${deps.task.name}`, {
    "ai.task.name": deps.task.name,
    "ai.task.version": deps.task.version,
    "ai.prompt.version": deps.promptVersion,
    "ai.schema.version": deps.schemaVersion,
    "ai.model": modelId,
    "broadly.workspace_id": ctx.workspaceId ?? null,
    "broadly.aggregate_id": ctx.aggregateId ?? null,
  });

  const baseRecord = {
    runId: crypto.randomUUID(),
    taskName: deps.task.name,
    taskVersion: deps.task.version,
    promptVersion: deps.promptVersion,
    schemaVersion: deps.schemaVersion,
    model: modelId,
    workspaceId: ctx.workspaceId ?? null,
    learnerId: ctx.learnerId ?? null,
    aggregateId: ctx.aggregateId ?? null,
    traceId: span.traceId,
    spanId: span.spanId,
  };

  try {
    const result: TaskRunResult<TOutput> = await runner(deps.task, input);

    const record: AiTaskRunRecord = {
      ...baseRecord,
      validationStatus: ValidationStatus.Succeeded,
      failureClass: null,
      failureMessage: null,
      inputTokens: result.usage.inputTokens,
      outputTokens: result.usage.outputTokens,
      costUsd: null,
      latencyMs: result.latencyMs,
      createdAt: now().toISOString(),
    };
    await deps.store.recordRun(record);
    span.end(
      "ok",
      redactionSafe({
        "ai.validation_status": ValidationStatus.Succeeded,
        "ai.input_tokens": result.usage.inputTokens,
        "ai.output_tokens": result.usage.outputTokens,
        "ai.latency_ms": result.latencyMs,
      }),
    );
    return { status: "succeeded", output: result.output, run: record };
  } catch (err) {
    const { failureClass, message } = classifyFailure(err);
    const record: AiTaskRunRecord = {
      ...baseRecord,
      validationStatus: ValidationStatus.Failed,
      failureClass,
      failureMessage: message,
      inputTokens: null,
      outputTokens: null,
      costUsd: null,
      latencyMs: 0,
      createdAt: now().toISOString(),
    };
    await deps.store.recordRun(record);
    span.end(
      "error",
      redactionSafe({
        "ai.validation_status": ValidationStatus.Failed,
        "ai.failure_class": failureClass,
        "ai.failure_message": message,
      }),
    );
    return { status: "failed", failureClass, error: message, run: record };
  }
}

function classifyFailure(err: unknown): {
  failureClass: FailureClass;
  message: string;
} {
  const root = err instanceof TaskRunError ? err.cause : err;
  if (root instanceof z.ZodError) {
    return {
      failureClass: FailureClass.Schema,
      message: `Schema validation failed: ${root.issues.map((i) => i.message).join("; ")}`,
    };
  }
  // AI SDK wraps schema validation in a TypeValidationError whose name we
  // check loosely to avoid pulling the SDK's internal types here.
  const name = root instanceof Error ? root.name : "";
  if (name === "TypeValidationError" || name === "AI_TypeValidationError") {
    return {
      failureClass: FailureClass.Schema,
      message: root instanceof Error ? root.message : String(root),
    };
  }
  if (name === "AbortError" || name === "TimeoutError") {
    return {
      failureClass: FailureClass.Provider,
      message: root instanceof Error ? root.message : String(root),
    };
  }
  return {
    failureClass: FailureClass.Provider,
    message: root instanceof Error ? root.message : String(root),
  };
}

