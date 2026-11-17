import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { gut } from "@/lib/learning/schemas";
import { scheduleCheckpoint } from "@/lib/learning/checkpoint-schedule";
import { admitAiSession, LearningError, guestMayContinue } from "@/lib/learning/service";
import { getPractice } from "@/lib/learning/practice-service";
import { needsReadmission } from "@/lib/learning/untangle";
import { practiceView, stepsLeft, type PracticeEvent } from "@/lib/learning/practice";
import { runAndSavePractice } from "@/lib/learning/practice-run";

export const maxDuration = 60;

/** The events a learner sends. Problems, verdicts and the close come only from the tutor. */
const learnerEvent = z.discriminatedUnion("type", [
  z.object({ type: z.literal("hint") }),
  z.object({
    type: z.literal("answer"),
    answer: z.string().max(4000),
    thinking: z.string().max(8000),
    gut: gut.nullable(),
    dontKnow: z.boolean().optional(),
  }),
  z.object({ type: z.literal("resume") }),
]);

/** Move a Practice Session on by one learner event; Broadly's steps follow until it's the learner's turn again. */
export const POST = route(async (req: Request, ctx: { params: Promise<{ practiceId: string }> }) => {
  const learner = await requireLearner();
  await guestMayContinue(learner);
  const { practiceId } = await ctx.params;
  const body = z.object({ event: learnerEvent }).safeParse(await req.json().catch(() => null));
  if (!body.success) throw new LearningError("That isn't something a practice session can take.", 400);
  const event: PracticeEvent = body.data.event;
  const row = await getPractice(learner.id, practiceId);
  // A session started on an earlier day is admitted again, for its remaining steps only.
  if (row.state.status !== "closed" && needsReadmission(row.lastActivityAt, new Date())) {
    await admitAiSession(learner, "practice", { stepsLeft: stepsLeft(row.state) });
  }
  const state = await runAndSavePractice(learner, row, event);
  if (row.state.status !== "closed" && state.status === "closed") scheduleCheckpoint(learner.id);
  return NextResponse.json({ state: practiceView(state) });
});
