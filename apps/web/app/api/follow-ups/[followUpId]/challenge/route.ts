import { Output, streamText } from "ai";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { isInflight, sharedTextStream } from "@/lib/ai/inflight";
import { tutor } from "@/lib/ai/tutor";
import { transferChallengePrompt } from "@/lib/ai/prompts";
import { transferChallenge } from "@/lib/learning/schemas";
import { callRecordFromEnd } from "@/lib/learning/cost";
import {
  followUpBackground,
  getFollowUp,
  LearningError,
  recordAiCall,
  saveFollowUpChallenge,
} from "@/lib/learning/service";
import { outcomeStatement } from "@/lib/learning/outcome-statement";

export const maxDuration = 60;

const TEXT = { "content-type": "text/plain; charset=utf-8" };

/**
 * Stream a Follow-up Challenge's transfer challenge: the node the learner
 * demonstrated, in a new situation. Generated once and stored; later visits
 * get the stored challenge. Concurrent requests share one generation.
 */
export const POST = route(async (_req: Request, ctx: { params: Promise<{ followUpId: string }> }) => {
  const learner = await requireLearner();
  const { followUpId } = await ctx.params;
  const { followUp, outcome } = await getFollowUp(learner.id, followUpId);
  const key = `follow-up:${followUpId}`;

  if (followUp.challenge && !isInflight(key)) {
    return new Response(JSON.stringify(followUp.challenge), { headers: TEXT });
  }
  const node = outcome.mapNodes.find((n) => n.id === followUp.nodeId);
  if (!node) throw new LearningError("That idea isn't on your map anymore.", 404);
  const background = await followUpBackground(followUp, outcome);
  const relatedIds = new Set(outcome.mapEdges.flatMap((e) => (e.from === node.id ? [e.to] : e.to === node.id ? [e.from] : [])));

  const stream = sharedTextStream(key, () => {
    const startedAt = Date.now();
    const result = streamText({
      model: tutor().model("reason"),
      output: Output.object({ schema: transferChallenge }),
      providerOptions: { google: { thinkingConfig: { thinkingLevel: "low" } } },
      prompt: transferChallengePrompt({
        outcome: outcomeStatement(outcome),
        calibration: outcome.calibration,
        node,
        related: outcome.mapNodes.filter((n) => relatedIds.has(n.id)).slice(0, 4),
        round: followUp.round,
        ...background,
      }),
      onEnd: (e) => recordAiCall(learner.id, "challenge", callRecordFromEnd(e, startedAt)),
    });
    return {
      textStream: result.textStream,
      finish: async () => saveFollowUpChallenge(learner.id, followUpId, { ...(await result.output), id: followUpId, nodeIds: [node.id] }),
    };
  });

  return new Response(stream, { headers: TEXT });
});
