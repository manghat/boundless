import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { z } from "zod";
import {
  FailureClass,
  InMemoryAiTaskRunStore,
  ValidationStatus,
} from "@broadly/db";
import { TaskRunError, type TaskDefinition } from "@broadly/ai-tasks";
import { captureSpans } from "@broadly/observability";
import { executeTaskRun } from "../execute-task-run.js";

const greetingSchema = z.object({ greeting: z.string() });
type Greeting = z.infer<typeof greetingSchema>;

const greetingTask: TaskDefinition<Greeting> = {
  name: "greeting-test",
  version: "0.1.0",
  schema: greetingSchema,
  promptTemplate: (input) => `Say hello in ${String(input["language"])}`,
};

let spanCapture: ReturnType<typeof captureSpans>;

beforeEach(() => {
  spanCapture = captureSpans();
});
afterEach(() => {
  spanCapture.restore();
});

describe("executeTaskRun", () => {
  it("persists a succeeded run with token usage, latency, trace id, and span id", async () => {
    const store = new InMemoryAiTaskRunStore();
    const result = await executeTaskRun(
      { language: "French" },
      { workspaceId: "ws_test", aggregateId: "youtube:abc" },
      {
        task: greetingTask,
        promptVersion: "1.0.0",
        schemaVersion: "1.0.0",
        store,
        runner: async () => ({
          taskName: "greeting-test",
          taskVersion: "0.1.0",
          output: { greeting: "Bonjour" },
          usage: { inputTokens: 12, outputTokens: 4 },
          latencyMs: 87,
        }),
      },
    );

    expect(result.status).toBe("succeeded");
    expect(result.status === "succeeded" && result.output.greeting).toBe("Bonjour");

    const runs = store.snapshot();
    expect(runs).toHaveLength(1);
    const run = runs[0]!;
    expect(run).toMatchObject({
      taskName: "greeting-test",
      taskVersion: "0.1.0",
      promptVersion: "1.0.0",
      schemaVersion: "1.0.0",
      validationStatus: ValidationStatus.Succeeded,
      failureClass: null,
      inputTokens: 12,
      outputTokens: 4,
      latencyMs: 87,
      workspaceId: "ws_test",
      aggregateId: "youtube:abc",
    });
    expect(run.traceId).toMatch(/^[0-9a-f]{32}$/);
    expect(run.spanId).toMatch(/^[0-9a-f]{16}$/);
    expect(run.model).toBe("google/gemini-3-flash");

    const spans = spanCapture.spans();
    expect(spans).toHaveLength(1);
    expect(spans[0]).toMatchObject({
      name: "ai.task.greeting-test",
      status: "ok",
      traceId: run.traceId,
      spanId: run.spanId,
    });
    expect(spans[0]!.attributes["ai.input_tokens"]).toBe(12);
    expect(spans[0]!.attributes["ai.output_tokens"]).toBe(4);
  });

  it("classifies schema validation failures as FailureClass.Schema", async () => {
    const store = new InMemoryAiTaskRunStore();
    const zodFailure = new TaskRunError(
      "greeting-test",
      new z.ZodError([
        { code: "custom", message: "greeting was not a string", path: ["greeting"] },
      ]),
    );
    const result = await executeTaskRun(
      { language: "Spanish" },
      { workspaceId: "ws_test" },
      {
        task: greetingTask,
        promptVersion: "1.0.0",
        schemaVersion: "1.0.0",
        store,
        runner: async () => {
          throw zodFailure;
        },
      },
    );

    expect(result.status).toBe("failed");
    expect(result.status === "failed" && result.failureClass).toBe(FailureClass.Schema);

    const run = store.snapshot()[0]!;
    expect(run.validationStatus).toBe(ValidationStatus.Failed);
    expect(run.failureClass).toBe(FailureClass.Schema);
    expect(run.failureMessage).toContain("greeting was not a string");

    const span = spanCapture.spans()[0]!;
    expect(span.status).toBe("error");
    expect(span.attributes["ai.failure_class"]).toBe(FailureClass.Schema);
  });

  it("classifies provider/network failures as FailureClass.Provider", async () => {
    const store = new InMemoryAiTaskRunStore();
    const result = await executeTaskRun(
      { language: "German" },
      { workspaceId: "ws_test" },
      {
        task: greetingTask,
        promptVersion: "1.0.0",
        schemaVersion: "1.0.0",
        store,
        runner: async () => {
          throw new TaskRunError("greeting-test", new Error("connect ECONNREFUSED"));
        },
      },
    );

    expect(result.status).toBe("failed");
    expect(result.status === "failed" && result.failureClass).toBe(FailureClass.Provider);

    const run = store.snapshot()[0]!;
    expect(run.failureClass).toBe(FailureClass.Provider);
    expect(run.failureMessage).toContain("ECONNREFUSED");
  });

  it("emits one span per execution with task/model/workspace metadata (provider substitution preserved)", async () => {
    const store = new InMemoryAiTaskRunStore();
    await executeTaskRun(
      { language: "Italian" },
      { workspaceId: "ws_meta", aggregateId: "youtube:xyz" },
      {
        task: greetingTask,
        promptVersion: "2.0.0",
        schemaVersion: "1.0.0",
        store,
        modelId: "openai/gpt-4o-mini",
        runner: async () => ({
          taskName: "greeting-test",
          taskVersion: "0.1.0",
          output: { greeting: "Ciao" },
          usage: { inputTokens: 5, outputTokens: 2 },
          latencyMs: 50,
        }),
      },
    );

    const spans = spanCapture.spans();
    expect(spans).toHaveLength(1);
    const span = spans[0]!;
    expect(span.attributes["ai.task.name"]).toBe("greeting-test");
    expect(span.attributes["ai.task.version"]).toBe("0.1.0");
    expect(span.attributes["ai.prompt.version"]).toBe("2.0.0");
    expect(span.attributes["ai.schema.version"]).toBe("1.0.0");
    expect(span.attributes["ai.model"]).toBe("openai/gpt-4o-mini");
    expect(span.attributes["broadly.workspace_id"]).toBe("ws_meta");
    expect(span.attributes["broadly.aggregate_id"]).toBe("youtube:xyz");

    const run = store.snapshot()[0]!;
    expect(run.model).toBe("openai/gpt-4o-mini");
  });

  it("never attaches large strings to spans (redactionSafe applied)", async () => {
    const store = new InMemoryAiTaskRunStore();
    await executeTaskRun(
      { language: "French" },
      { workspaceId: "ws_test" },
      {
        task: greetingTask,
        promptVersion: "1.0.0",
        schemaVersion: "1.0.0",
        store,
        runner: async () => ({
          taskName: "greeting-test",
          taskVersion: "0.1.0",
          output: { greeting: "x".repeat(2000) },
          usage: { inputTokens: 1, outputTokens: 1 },
          latencyMs: 1,
        }),
      },
    );

    const span = spanCapture.spans()[0]!;
    for (const value of Object.values(span.attributes)) {
      if (typeof value === "string") {
        expect(value.length).toBeLessThanOrEqual(256);
      }
    }
  });
});
