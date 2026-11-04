import { NextResponse } from "next/server";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { undoAddition } from "@/lib/learning/learner-context-service";

/** Undo an addition: takes out exactly that line. */
export const POST = route(async (_req: Request, ctx: { params: Promise<{ additionId: string }> }) => {
  const learner = await requireLearner();
  const { additionId } = await ctx.params;
  return NextResponse.json(await undoAddition(learner.id, additionId));
});
