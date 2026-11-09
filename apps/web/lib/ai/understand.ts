import "server-only";
import { Output, streamText } from "ai";
import { tutor } from "@/lib/ai/tutor";
import { understandPrompt } from "@/lib/ai/prompts";
import { clockToSecondsText, modelUnderstanding, toCanonicalUnderstanding } from "@/lib/ai/understanding";
import { callRecordFromEnd, type AiCallRecord } from "@/lib/learning/cost";
import type { ResourceUnderstanding } from "@/lib/learning/schemas";

export type UnderstandableVideo = { url: string; title: string; author: string | null; durationSeconds: number | null };

/**
 * Broadly watching a video: the one understand call, shared by the understand
 * route (which streams it to the learner) and the seed script (which waits
 * for the end), so the seed understands videos exactly as imports do.
 * `onCall` receives the call's usage when it ends.
 */
export function understandVideo(video: UnderstandableVideo, onCall: (call: AiCallRecord) => void | PromiseLike<void>) {
  const startedAt = Date.now();
  const result = streamText({
    model: tutor().model("understand"),
    output: Output.object({ schema: modelUnderstanding }),
    providerOptions: {
      google: { mediaResolution: "MEDIA_RESOLUTION_LOW", thinkingConfig: { thinkingLevel: "low" } },
    },
    onEnd: (e) => onCall(callRecordFromEnd(e, startedAt)),
    messages: [
      {
        role: "user",
        content: [
          { type: "file", data: video.url, mediaType: "video/mp4" },
          { type: "text", text: understandPrompt({ title: video.title, author: video.author, durationSeconds: video.durationSeconds }) },
        ],
      },
    ],
  });
  return {
    /** The model writes clock strings; learners' clients receive seconds. */
    textStream: result.textStream.pipeThrough(clockToSecondsText()) as unknown as AsyncIterable<string>,
    /** The finished understanding, in canonical form. Resolves once the stream has been read (or `consume`d). */
    understanding: async (): Promise<ResourceUnderstanding> => toCanonicalUnderstanding(await result.output),
    /** Reads the stream to its end without a reader, for callers that only want the result. */
    consume: () => result.consumeStream(),
    model: tutor().modelId("understand"),
  };
}
