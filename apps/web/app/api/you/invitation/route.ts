import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { INVITATION_ANSWERS } from "@/lib/learning/learner-context";
import { answerInvitation } from "@/lib/learning/learner-context-service";
import { LearningError } from "@/lib/learning/service";

/** The Desk's invitation, skipped, or its one reminder, dismissed. */
export const POST = route(async (req: Request) => {
  const learner = await requireLearner();
  const body = z.object({ answer: z.enum(INVITATION_ANSWERS) }).safeParse(await req.json().catch(() => null));
  if (!body.success) throw new LearningError("That didn't reach me in one piece. Try again.", 400);
  await answerInvitation(learner.id, body.data.answer);
  return NextResponse.json({ ok: true });
});
