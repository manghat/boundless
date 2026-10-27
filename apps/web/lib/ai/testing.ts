import { MockLanguageModelV4, convertArrayToReadableStream } from "ai/test";
import { setTutor, type Tutor } from "@/lib/ai/tutor";

/**
 * Test helpers for the tutor seam. Every model call in the app goes through
 * `tutor()`, so installing a mock tutor here drives any route without Gemini.
 */

type MockOptions = ConstructorParameters<typeof MockLanguageModelV4>[0];

const usage = {
  inputTokens: { total: 10, noCache: 10, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 10, text: 10, reasoning: undefined },
};
const stop = { unified: "stop" as const, raw: "stop" };

/** Install a tutor whose every role is the given mock model. Pass null to restore Gemini. */
export function useTestTutor(model: MockLanguageModelV4 | null): Tutor | null {
  if (!model) {
    setTutor(null);
    return null;
  }
  const t: Tutor = { model: () => model, modelId: () => model.modelId, searchTools: {} };
  setTutor(t);
  return t;
}

/**
 * Install a mock tutor built from raw AI SDK mock options. Like Gemini, it
 * takes file URLs (YouTube videos) as they are, so tests never download them.
 */
export function mockTutor(options: MockOptions) {
  const model = new MockLanguageModelV4({ supportedUrls: { "*/*": [/^https?:\/\//] }, ...options });
  return { model, tutor: useTestTutor(model)! };
}

/** Install a mock tutor that streams the given text chunks. */
export function streamingTutor(chunks: string[]) {
  return mockTutor({
    doStream: async () => ({
      stream: convertArrayToReadableStream([
        { type: "stream-start" as const, warnings: [] },
        { type: "text-start" as const, id: "t0" },
        ...chunks.map((delta) => ({ type: "text-delta" as const, id: "t0", delta })),
        { type: "text-end" as const, id: "t0" },
        { type: "finish" as const, finishReason: stop, usage },
      ]),
    }),
  });
}

/** Install a mock tutor that answers every generate call with the given text (e.g. JSON for structured output). */
export function generatingTutor(text: string) {
  return mockTutor({
    doGenerate: async () => ({ content: [{ type: "text" as const, text }], finishReason: stop, usage, warnings: [] }),
  });
}
