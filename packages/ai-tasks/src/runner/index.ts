import { generateText, Output } from "ai";
import type { LanguageModel } from "ai";
import type { ZodType } from "zod";

export interface TaskDefinition<TOutput> {
  name: string;
  version: string;
  schema: ZodType<TOutput>;
  promptTemplate: (input: Record<string, unknown>) => string;
}

export interface TaskRunResult<TOutput> {
  taskName: string;
  taskVersion: string;
  output: TOutput;
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
  latencyMs: number;
}

export class TaskRunError extends Error {
  readonly taskName: string;
  readonly cause: unknown;

  constructor(taskName: string, cause: unknown) {
    const message = cause instanceof Error ? cause.message : String(cause);
    super(`Task "${taskName}" failed: ${message}`);
    this.name = "TaskRunError";
    this.taskName = taskName;
    this.cause = cause;
  }
}

export interface TaskRunOptions {
  maxRetries?: number;
  timeoutMs?: number;
}

export const DEFAULT_MODEL_ID = "google/gemini-3-flash";

// Plain model ids are routed through Vercel AI Gateway by the AI SDK.
export const MODELS = {
  production: DEFAULT_MODEL_ID,
} as const;

export type SupportedProvider = keyof typeof MODELS;

export const DEFAULT_MODEL: LanguageModel = MODELS.production;

export async function runTask<TOutput>(
  task: TaskDefinition<TOutput>,
  input: Record<string, unknown>,
  options: TaskRunOptions = {},
): Promise<TaskRunResult<TOutput>> {
  return runTaskWithModel(task, input, DEFAULT_MODEL, options);
}

export async function runTaskWithModel<TOutput>(
  task: TaskDefinition<TOutput>,
  input: Record<string, unknown>,
  model: LanguageModel,
  options: TaskRunOptions = {},
): Promise<TaskRunResult<TOutput>> {
  const { maxRetries = 2, timeoutMs = 30_000 } = options;
  const start = Date.now();

  const abortController = new AbortController();
  const timeoutHandle = setTimeout(() => abortController.abort(), timeoutMs);

  try {
    const { output, usage } = await generateText({
      model,
      output: Output.object({ schema: task.schema }),
      prompt: task.promptTemplate(input),
      maxRetries,
      abortSignal: abortController.signal,
    });
    clearTimeout(timeoutHandle);

    return {
      taskName: task.name,
      taskVersion: task.version,
      output: output as TOutput,
      usage: {
        inputTokens: usage.inputTokens ?? 0,
        outputTokens: usage.outputTokens ?? 0,
      },
      latencyMs: Date.now() - start,
    };
  } catch (err) {
    clearTimeout(timeoutHandle);
    if (err instanceof TaskRunError) throw err;
    throw new TaskRunError(task.name, err);
  }
}
