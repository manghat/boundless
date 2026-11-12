import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { practiceView } from "@/lib/learning/practice";
import { keepPracticeNutshell } from "@/lib/learning/practice-service";
import { LearningError } from "@/lib/learning/service";

/** `shortened` counts only for an answer too long to keep as it stands. */
const Body = z.object({ shortened: z.string().max(4000).optional() });

/** Keep the session's Nutshell. The server checks it was called That's it, and keeps the stored answer. */
export const POST = route(async (req: Request, ctx: { params: Promise<{ practiceId: string }> }) => {
  const learner = await requireLearner();
  const { practiceId } = await ctx.params;
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) throw new LearningError("That isn't something to keep.", 400);
  const state = await keepPracticeNutshell(learner.id, practiceId, body.data.shortened);
  return NextResponse.json({ state: practiceView(state) });
});
