import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { acceptCarryOver, LearningError } from "@/lib/learning/service";

const body = z.object({ nodeId: z.string().min(1).max(128) });

/** The learner counts a concept they demonstrated in another outcome here too. Only their tap moves it. */
export const POST = route(async (req: Request, ctx: { params: Promise<{ outcomeId: string }> }) => {
  const learner = await requireLearner();
  const { outcomeId } = await ctx.params;
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new LearningError("I couldn't tell which idea you meant. Try again.");
  const progress = await acceptCarryOver(learner.id, outcomeId, parsed.data.nodeId);
  return NextResponse.json({ progress });
});
