import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { LearningError } from "@/lib/learning/service";
import { answerPracticeOffer } from "@/lib/learning/practice-service";
import { practiceView } from "@/lib/learning/practice";

const keys = z.array(z.string().min(1).max(128)).max(32);
const body = z.object({ demonstrated: keys, anotherPass: keys });

/** The learner answers the close's offer: what they take up moves; empty lists say "not now". */
export const POST = route(async (req: Request, ctx: { params: Promise<{ practiceId: string }> }) => {
  const learner = await requireLearner();
  const { practiceId } = await ctx.params;
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new LearningError("I couldn't tell what you chose. Try again.", 400);
  const state = await answerPracticeOffer(learner.id, practiceId, parsed.data);
  return NextResponse.json({ state: practiceView(state) });
});
