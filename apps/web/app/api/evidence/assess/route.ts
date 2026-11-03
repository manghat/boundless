import { after } from "next/server";
import { createTextStreamResponse, Output, streamText } from "ai";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { newId } from "@/lib/id";
import { route } from "@/lib/http";
import { googleOptions, tutor } from "@/lib/ai/tutor";
import { assessPrompt } from "@/lib/ai/prompts";
import { challengeSource, evidenceAssessment } from "@/lib/learning/schemas";
import { callRecordFromEnd } from "@/lib/learning/cost";
import { LearningError, recordAiCall, saveEvidence } from "@/lib/learning/service";
import { normalizeAssessment } from "@/components/coach/assessment";
import { loadChallengeContext } from "@/app/api/coach/context";
import { learnerCharCount, MIN_LEARNER_CHARS, toEvidenceTurns, transcriptFor } from "@/app/api/coach/messages";
import { outcomeStatement } from "@/lib/learning/outcome-statement";

export const maxDuration = 90;

const body = z.object({
  outcomeId: z.string().min(1).max(64),
  attachmentId: z.string().min(1).max(64).nullish(),
  challengeId: z.string().min(1).max(128),
  source: challengeSource.nullish(),
  messages: z.array(z.unknown()).max(200),
});

/**
 * "See what I showed": stream a reasoned read of the Evidence Conversation.
 * The evidence id is generated up front and returned in the `x-evidence-id`
 * header; the assessment is validated and saved under that id once complete
 * (even if the learner closes the panel mid-stream).
 */
export const POST = route(async (req: Request) => {
  const learner = await requireLearner();
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new LearningError("I couldn't read that conversation. Try again in a moment.");
  const { outcomeId, attachmentId, challengeId } = parsed.data;
  const source = parsed.data.source ?? "plan";

  const messages = toEvidenceTurns(parsed.data.messages);
  if (learnerCharCount(messages) < MIN_LEARNER_CHARS) {
    throw new LearningError("Tell me a little more first — even a couple of sentences gives me something real to read.");
  }

  const ctx = await loadChallengeContext(learner.id, { outcomeId, attachmentId, challengeId, source });
  const nodeIds = new Set(ctx.nodes.map((n) => n.id));
  const evidenceId = newId("evd");

  const startedAt = Date.now();
  const result = streamText({
    model: tutor().model("reason"),
    output: Output.object({ schema: evidenceAssessment }),
    providerOptions: googleOptions({ thinkingConfig: { thinkingLevel: "low" } }),
    prompt: assessPrompt({
      outcome: outcomeStatement(ctx.outcome),
      challenge: ctx.challenge,
      nodes: ctx.nodes,
      transcript: transcriptFor(messages),
      guidance: ctx.guidance,
      followUp: ctx.followUp,
    }),
    onEnd: (e) => recordAiCall(learner.id, "assess", callRecordFromEnd(e, startedAt)),
  });

  after(async () => {
    try {
      const assessment = normalizeAssessment(await result.output, nodeIds);
      await saveEvidence(learner.id, {
        id: evidenceId,
        outcomeId,
        attachmentId: ctx.attachment?.id ?? null,
        challengeId,
        challengeSource: source,
        messages,
        assessment,
      });
    } catch (err) {
      console.error("assess failed", err);
    }
  });

  return createTextStreamResponse({ stream: result.textStream, headers: { "x-evidence-id": evidenceId } });
});
