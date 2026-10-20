import { NextResponse } from "next/server";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { dismissCandidate } from "@/lib/learning/service";

/** "Not for me": the candidate never comes back for this gap. */
export const POST = route(async (_req: Request, ctx: { params: Promise<{ candidateId: string }> }) => {
  const learner = await requireLearner();
  const { candidateId } = await ctx.params;
  await dismissCandidate(learner.id, candidateId);
  return NextResponse.json({ ok: true });
});
