import { Output, streamText } from "ai";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { isInflight, sharedTextStream } from "@/lib/ai/inflight";
import { tutor } from "@/lib/ai/tutor";
import { planPrompt } from "@/lib/ai/prompts";
import { loadLearnerContext } from "@/lib/learning/learner-context-service";
import { generatedOutcomePlan } from "@/lib/learning/schemas";
import { callRecordFromEnd } from "@/lib/learning/cost";
import { getAttachment, LearningError, recordAiCall, savePlan } from "@/lib/learning/service";
import { plannerHeldConcepts } from "@/lib/learning/map-service";
import { outcomeStatement } from "@/lib/learning/outcome-statement";

export const maxDuration = 120;

const TEXT = { "content-type": "text/plain; charset=utf-8" };

/**
 * Stream the Outcome Plan (fit, map, gaps, queue, challenges) for one
 * attachment. Pass `{ refresh: true }` to regenerate a stale snapshot.
 * Concurrent requests share one generation (see lib/ai/inflight.ts).
 */
export const POST = route(async (req: Request, ctx: { params: Promise<{ attachmentId: string }> }) => {
  const learner = await requireLearner();
  const { attachmentId } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as { refresh?: boolean };
  const { attachment, outcome, resource } = await getAttachment(learner.id, attachmentId);
  const key = `plan:${attachmentId}`;

  if (attachment.plan && !body.refresh && !isInflight(key)) {
    return new Response(JSON.stringify(attachment.plan), { headers: TEXT });
  }
  if (!resource.understanding) throw new LearningError("Broadly is still reading this resource.", 409);
  const understanding = resource.understanding;
  // The held concepts nearest this video's ideas, not the most recent.
  const ledgerConcepts = await plannerHeldConcepts(
    learner.id,
    understanding.concepts.map((c) => c.id),
    outcome.mapNodes.map((n) => n.id),
    tutor().embeddingId,
  );

  const learnerContext = await loadLearnerContext(learner.id);

  const stream = sharedTextStream(key, () => {
    const startedAt = Date.now();
    const result = streamText({
      model: tutor().model("reason"),
      output: Output.object({ schema: generatedOutcomePlan }),
      providerOptions: { google: { thinkingConfig: { thinkingLevel: "low" } } },
      prompt: planPrompt({
        outcome: outcomeStatement(outcome),
        calibration: outcome.calibration,
        resourceTitle: resource.title,
        understanding,
        existingMap: { nodes: outcome.mapNodes, edges: outcome.mapEdges },
        ledgerConcepts,
        focus: attachment.focus,
        learnerContext,
      }),
      onEnd: (e) => recordAiCall(learner.id, "plan", callRecordFromEnd(e, startedAt)),
    });
    return {
      textStream: result.textStream,
      finish: async () => savePlan(learner.id, attachmentId, await result.output),
    };
  });

  return new Response(stream, { headers: TEXT });
});
