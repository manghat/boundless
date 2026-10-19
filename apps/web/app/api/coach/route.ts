import { createUIMessageStreamResponse, streamText, toUIMessageStream } from "ai";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { googleOptions, models } from "@/lib/ai/models";
import { coachSystemPrompt, planSummaryForCoach } from "@/lib/ai/prompts";
import { LearningError } from "@/lib/learning/service";
import { loadChallengeContext } from "./context";
import { learnerTurnCount, MAX_LEARNER_TURNS, toModelTurns } from "./messages";

export const maxDuration = 60;

const body = z.object({
  outcomeId: z.string().min(1).max(64),
  attachmentId: z.string().min(1).max(64).nullish(),
  challengeId: z.string().min(1).max(128),
  segmentIndex: z.number().int().min(0).max(10_000).nullish(),
  messages: z.array(z.unknown()).max(200),
});

/**
 * One turn of the Evidence Conversation. The client sends ids and the messages
 * so far; the challenge, map and resource context are loaded here, never trusted
 * from the browser.
 */
export const POST = route(async (req: Request) => {
  const learner = await requireLearner();
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new LearningError("That message didn't reach me in one piece. Try sending it again.");
  const { outcomeId, attachmentId, challengeId, segmentIndex, messages } = parsed.data;

  const turns = toModelTurns(messages);
  if (turns.at(-1)?.role !== "user") throw new LearningError("Say a little something and I'll pick it up from there.");
  if (learnerTurnCount(turns) > MAX_LEARNER_TURNS) {
    throw new LearningError("We've covered a lot of ground. Tap “See what I showed” and I'll read it all back to you.");
  }

  const ctx = await loadChallengeContext(learner.id, { outcomeId, attachmentId, challengeId });
  const plan = ctx.attachment.plan;
  const segmentContext =
    plan && segmentIndex != null ? planSummaryForCoach(plan, segmentIndex, ctx.resource.understanding ?? null) : null;

  const result = streamText({
    model: models.coach,
    instructions: coachSystemPrompt({
      outcomeLabel: ctx.outcome.label,
      challenge: ctx.challenge,
      nodes: ctx.nodes,
      resourceTitle: ctx.resource.title,
      segmentContext,
    }),
    messages: turns,
    providerOptions: googleOptions({ thinkingConfig: { thinkingLevel: "low" } }),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      onError: (err) => {
        console.error("coach failed", err);
        return "The coach lost the thread for a moment.";
      },
    }),
  });
});
