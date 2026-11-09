import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { sharedTextStream } from "@/lib/ai/inflight";
import { understandVideo } from "@/lib/ai/understand";
import { scheduleCommonGroundRebuild } from "@/lib/learning/common-ground-schedule";
import {
  getResource,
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

  const stream = sharedTextStream(`understand:${resource.id}`, () => {
    void markUnderstanding(resource.id, "understanding");
    const run = understandVideo(resource, (call) => recordAiCall(learner.id, "understand", call));
    return {
      textStream: run.textStream,
      finish: async () =>
        // A video's first understanding rebuilds Common Ground after the response; a copy doesn't.
        saveUnderstanding(learner.id, resource.id, await run.understanding(), run.model, {
          onFirstUnderstood: scheduleCommonGroundRebuild,
        }),
      fail: async (err) =>
        markUnderstanding(resource.id, "failed", { error: err instanceof Error ? err.message : String(err) }),
    };
  });

  return new Response(stream, { headers: TEXT });
});
