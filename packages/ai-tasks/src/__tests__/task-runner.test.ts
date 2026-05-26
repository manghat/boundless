import { describe, it, expect } from "vitest";
import { MockLanguageModelV3 } from "ai/test";
import { z } from "zod";
import {
  DEFAULT_MODEL,
  DEFAULT_MODEL_ID,
  MODELS,
  runTaskWithModel,
  type TaskDefinition,
} from "../runner/index.js";

const greetingSchema = z.object({
  greeting: z.string(),
  language: z.string(),
});

type GreetingOutput = z.infer<typeof greetingSchema>;

const greetingTask: TaskDefinition<GreetingOutput> = {
  name: "generate-greeting",
  version: "1.0.0",
  schema: greetingSchema,
  promptTemplate: (input: Record<string, unknown>) =>
    `Say hello in ${input["language"]}.`,
};

function makeMockModel(output: GreetingOutput) {
  return new MockLanguageModelV3({
    doGenerate: async () => ({
      content: [{ type: "text", text: JSON.stringify(output) }],
      finishReason: { unified: "stop", raw: undefined },
      usage: {
        inputTokens: { total: 10, noCache: 10, cacheRead: undefined, cacheWrite: undefined },
        outputTokens: { total: 20, text: 20, reasoning: undefined },
      },
      warnings: [],
    }),
  });
}

describe("runTask", () => {
  it("defaults production task execution to a Gemini model (gateway by default, direct API when GEMINI_API_KEY is set)", () => {
    const hasDirectKey =
      Boolean(process.env["GEMINI_API_KEY"]) ||
      Boolean(process.env["GOOGLE_GENERATIVE_AI_API_KEY"]);
    if (hasDirectKey) {
      expect(DEFAULT_MODEL_ID).toBe("google:gemini-2.5-flash");
    } else {
      expect(DEFAULT_MODEL_ID).toBe("google/gemini-3-flash");
      // When no direct key is present, DEFAULT_MODEL falls back to the plain
      // gateway model id which is itself a LanguageModel reference.
      expect(DEFAULT_MODEL).toBe(DEFAULT_MODEL_ID);
    }
    expect(MODELS.production).toBe(DEFAULT_MODEL_ID);
  });

  it("keeps direct model injection out of the public package API", async () => {
    const publicApi = await import("../index.js");

    expect("runTaskWithModel" in publicApi).toBe(false);
  });

  it("returns validated structured output", async () => {
    const expected: GreetingOutput = { greeting: "Bonjour", language: "French" };
    const result = await runTaskWithModel(greetingTask, { language: "French" }, makeMockModel(expected));

    expect(result.output.greeting).toBe("Bonjour");
    expect(result.output.language).toBe("French");
  });

  it("records input and output token usage", async () => {
    const result = await runTaskWithModel(
      greetingTask,
      { language: "Spanish" },
      makeMockModel({ greeting: "Hola", language: "Spanish" })
    );

    expect(result.usage.inputTokens).toBe(10);
    expect(result.usage.outputTokens).toBe(20);
  });

  it("records latency in milliseconds", async () => {
    const result = await runTaskWithModel(
      greetingTask,
      { language: "German" },
      makeMockModel({ greeting: "Hallo", language: "German" })
    );

    expect(typeof result.latencyMs).toBe("number");
    expect(result.latencyMs).toBeGreaterThanOrEqual(0);
  });

  it("includes task name and version in run metadata", async () => {
    const result = await runTaskWithModel(
      greetingTask,
      { language: "Italian" },
      makeMockModel({ greeting: "Ciao", language: "Italian" })
    );

    expect(result.taskName).toBe("generate-greeting");
    expect(result.taskVersion).toBe("1.0.0");
  });

  it("throws a TaskRunError with task context when the model fails", async () => {
    const failingModel = new MockLanguageModelV3({
      doGenerate: async () => {
        throw new Error("Provider unavailable");
      },
    });

    await expect(
      runTaskWithModel(greetingTask, { language: "Japanese" }, failingModel)
    ).rejects.toMatchObject({
      taskName: "generate-greeting",
      cause: expect.objectContaining({ message: "Provider unavailable" }),
    });
  });
});
