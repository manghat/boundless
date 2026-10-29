import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { answerEngagedOffer, LearningError } from "@/lib/learning/service";

const body = z.object({ nodeIds: z.array(z.string().min(1).max(200)).min(1).max(100), accept: z.boolean() });

/**
 * The learner answers the engaged offer Broadly made after watching. Only
 * accepting moves Progress State; "not yet" quiets the offer until they watch
 * the concept again.
 */
export const POST = route(async (req: Request, ctx: { params: Promise<{ outcomeId: string }> }) => {
  const learner = await requireLearner();
  const { outcomeId } = await ctx.params;
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new LearningError("That answer didn't come through.");
  return NextResponse.json(await answerEngagedOffer(learner.id, outcomeId, parsed.data.nodeIds, parsed.data.accept));
});
