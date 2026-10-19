import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { LearningError, refineOutcome } from "@/lib/learning/service";

const refineBody = z.object({ label: z.string().trim().min(3, "Give it a few more words.").max(200, "Keep it under 200 characters.") });

/** Outcome Refinement: the learner rewords their outcome. Plans become stale, they are never auto-recomputed. */
export const PATCH = route(async (req: Request, ctx: { params: Promise<{ outcomeId: string }> }) => {
  const learner = await requireLearner();
  const { outcomeId } = await ctx.params;
  const parsed = refineBody.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new LearningError(parsed.error.issues[0]?.message ?? "That wording didn't come through.");
  await refineOutcome(learner.id, outcomeId, parsed.data.label);
  return NextResponse.json({ label: parsed.data.label });
});
