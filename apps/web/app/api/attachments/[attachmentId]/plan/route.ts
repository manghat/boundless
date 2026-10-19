import { after } from "next/server";
import { createTextStreamResponse, Output, streamText } from "ai";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { models } from "@/lib/ai/models";
import { planPrompt } from "@/lib/ai/prompts";
import { outcomePlan } from "@/lib/learning/schemas";
import { getAttachment, LearningError, savePlan } from "@/lib/learning/service";

export const maxDuration = 120;

/**
 * Stream the Outcome Plan (fit, map, gaps, queue, challenges) for one
 * attachment. Pass `{ refresh: true }` to regenerate a stale snapshot.
 */
export const POST = route(async (req: Request, ctx: { params: Promise<{ attachmentId: string }> }) => {
  const learner = await requireLearner();
  const { attachmentId } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as { refresh?: boolean };
  const { attachment, outcome, resource } = await getAttachment(learner.id, attachmentId);

  if (attachment.plan && !body.refresh) {
    return new Response(JSON.stringify(attachment.plan), { headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  if (!resource.understanding) throw new LearningError("Broadly is still reading this resource.", 409);

  const result = streamText({
    model: models.reason,
    output: Output.object({ schema: outcomePlan }),
    providerOptions: { google: { thinkingConfig: { thinkingLevel: "low" } } },
    prompt: planPrompt({
      outcomeLabel: outcome.label,
      calibration: outcome.calibration,
      resourceTitle: resource.title,
      understanding: resource.understanding,
      existingMap: { nodes: outcome.mapNodes, edges: outcome.mapEdges },
    }),
  });

  after(async () => {
    try {
      await savePlan(learner.id, attachmentId, await result.output);
    } catch (err) {
      console.error("plan failed", err);
    }
  });

  return createTextStreamResponse({ stream: result.textStream });
});
