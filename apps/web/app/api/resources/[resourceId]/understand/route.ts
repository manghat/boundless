import { Output, streamText } from "ai";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { sharedTextStream } from "@/lib/ai/inflight";
import { tutor } from "@/lib/ai/tutor";
import { understandPrompt } from "@/lib/ai/prompts";
import { clockToSecondsText, modelUnderstanding, toCanonicalUnderstanding } from "@/lib/ai/understanding";
import { GUEST_UNPROCESSED_MESSAGE } from "@/lib/learning/allowance";
import { callRecordFromEnd } from "@/lib/learning/cost";
import {
  getResource,
  LearningError,
  markUnderstanding,
  recordAiCall,
  reuseUnderstanding,
  saveUnderstanding,
} from "@/lib/learning/service";

export const maxDuration = 300;

const TEXT = { "content-type": "text/plain; charset=utf-8" };

/**
 * Stream Broadly watching a resource. The client renders the partial
 * ResourceUnderstanding as it arrives (useObject). If the resource was
 * already understood, the cached understanding is returned as one chunk.
 * Concurrent requests share one generation (see lib/ai/inflight.ts).
 */
export const POST = route(async (_req: Request, ctx: { params: Promise<{ resourceId: string }> }) => {
  const learner = await requireLearner();
  const { resourceId } = await ctx.params;
  const resource = await getResource(learner.id, resourceId);

  if (resource.status === "ready" && resource.understanding) {
    return new Response(JSON.stringify(resource.understanding), { headers: TEXT });
  }

  // Rows from before reuse existed, and races: copy rather than watch again.
  const reused = await reuseUnderstanding(learner.id, resource);
  if (reused) return new Response(JSON.stringify(reused), { headers: TEXT });

  // Guests never start a fresh watch, whatever row they hold (pre-cap rows, failed ones).
  if (learner.isGuest) throw new LearningError(GUEST_UNPROCESSED_MESSAGE, 403, "guest-unprocessed");

  const stream = sharedTextStream(`understand:${resource.id}`, () => {
    void markUnderstanding(resource.id, "understanding");
    const startedAt = Date.now();
    const result = streamText({
      model: tutor().model("understand"),
      output: Output.object({ schema: modelUnderstanding }),
      providerOptions: {
        google: { mediaResolution: "MEDIA_RESOLUTION_LOW", thinkingConfig: { thinkingLevel: "low" } },
      },
      onEnd: (e) => recordAiCall(learner.id, "understand", callRecordFromEnd(e, startedAt)),
      messages: [
        {
          role: "user",
          content: [
            { type: "file", data: resource.url, mediaType: "video/mp4" },
            { type: "text", text: understandPrompt({ title: resource.title, author: resource.author, durationSeconds: resource.durationSeconds }) },
          ],
        },
      ],
    });
    return {
      // The model writes clock strings; learners' clients receive seconds.
      textStream: result.textStream.pipeThrough(clockToSecondsText()) as unknown as AsyncIterable<string>,
      finish: async () =>
        saveUnderstanding(learner.id, resource.id, toCanonicalUnderstanding(await result.output), tutor().modelId("understand")),
      fail: async (err) =>
        markUnderstanding(resource.id, "failed", { error: err instanceof Error ? err.message : String(err) }),
    };
  });

  return new Response(stream, { headers: TEXT });
});
