import { after } from "next/server";
import { createTextStreamResponse, Output, streamText } from "ai";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { MODEL_IDS, models } from "@/lib/ai/models";
import { understandPrompt } from "@/lib/ai/prompts";
import { resourceUnderstanding } from "@/lib/learning/schemas";
import { getResource, markUnderstanding, saveUnderstanding } from "@/lib/learning/service";

export const maxDuration = 300;

/**
 * Stream Broadly watching a resource. The client renders the partial
 * ResourceUnderstanding as it arrives (useObject). If the resource was
 * already understood, the cached understanding is returned as one chunk.
 */
export const POST = route(async (_req: Request, ctx: { params: Promise<{ resourceId: string }> }) => {
  const learner = await requireLearner();
  const { resourceId } = await ctx.params;
  const resource = await getResource(learner.id, resourceId);

  if (resource.status === "ready" && resource.understanding) {
    return new Response(JSON.stringify(resource.understanding), { headers: { "content-type": "text/plain; charset=utf-8" } });
  }

  await markUnderstanding(resource.id, "understanding");
  const result = streamText({
    model: models.understand,
    output: Output.object({ schema: resourceUnderstanding }),
    providerOptions: {
      google: { mediaResolution: "MEDIA_RESOLUTION_LOW", thinkingConfig: { thinkingLevel: "low" } },
    },
    messages: [
      {
        role: "user",
        content: [
          { type: "file", data: resource.url, mediaType: "video/mp4" },
          { type: "text", text: understandPrompt({ title: resource.title, author: resource.author }) },
        ],
      },
    ],
  });

  // Persist even if the learner navigates away mid-stream.
  after(async () => {
    try {
      const understanding = await result.output;
      await saveUnderstanding(learner.id, resource.id, understanding, MODEL_IDS.understand);
    } catch (err) {
      console.error("understand failed", err);
      await markUnderstanding(resource.id, "failed", { error: err instanceof Error ? err.message : String(err) });
    }
  });

  return createTextStreamResponse({ stream: result.textStream });
});
