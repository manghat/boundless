import { createUIMessageStreamResponse, streamText, toUIMessageStream } from "ai";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { googleOptions, tutor } from "@/lib/ai/tutor";
import { coachSystemPrompt, planSummaryForCoach } from "@/lib/ai/prompts";
import { loadLearnerContext } from "@/lib/learning/learner-context-service";
import { callRecordFromEnd } from "@/lib/learning/cost";
import { challengeSource } from "@/lib/learning/schemas";
import { LearningError, spendAiBudget } from "@/lib/learning/service";
import { loadChallengeContext } from "./context";
import { learnerTurnCount, MAX_LEARNER_TURNS, toModelTurns } from "./messages";
import { outcomeStatement } from "@/lib/learning/outcome-statement";

export const maxDuration = 60;

const body = z.object({
  outcomeId: z.string().min(1).max(64),
  attachmentId: z.string().min(1).max(64).nullish(),
  challengeId: z.string().min(1).max(128),
  source: challengeSource.nullish(),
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
  const { outcomeId, attachmentId, challengeId, source, segmentIndex, messages } = parsed.data;

  const turns = toModelTurns(messages);
  if (turns.at(-1)?.role !== "user") throw new LearningError("Say a little something and I'll pick it up from there.");
  if (learnerTurnCount(turns) > MAX_LEARNER_TURNS) {
    throw new LearningError("We've covered a lot of ground. Tap “See what I showed” and I'll read it all back to you.");
  }

  const meter = await spendAiBudget(learner, "coach");
  const ctx = await loadChallengeContext(learner.id, { outcomeId, attachmentId, challengeId, source });
  const plan = ctx.attachment?.plan;
  const segmentContext =
    plan && segmentIndex != null ? planSummaryForCoach(plan, segmentIndex, ctx.resource?.understanding ?? null) : null;

  const learnerContext = await loadLearnerContext(learner.id);

  const startedAt = Date.now();
  const result = streamText({
    model: tutor().model("coach"),
    instructions: coachSystemPrompt({
      outcome: outcomeStatement(ctx.outcome),
      challenge: ctx.challenge,
      nodes: ctx.nodes,
      resourceTitle: ctx.resource?.title ?? null,
      segmentContext,
      guidance: ctx.guidance,
      learnerContext,
    }),
    messages: turns,
    providerOptions: googleOptions({ thinkingConfig: { thinkingLevel: "low" } }),
    onEnd: (e) => meter(callRecordFromEnd(e, startedAt)),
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
