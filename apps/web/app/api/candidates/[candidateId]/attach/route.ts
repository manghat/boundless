import { NextResponse } from "next/server";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { attachCandidate } from "@/lib/learning/service";

/** Attach a Resource Candidate with a focus on its gap and window. Its plan then streams and merges into the map. */
export const POST = route(async (_req: Request, ctx: { params: Promise<{ candidateId: string }> }) => {
  const learner = await requireLearner();
  const { candidateId } = await ctx.params;
  const attachment = await attachCandidate(learner.id, candidateId);
  return NextResponse.json({ attachment: { id: attachment.id, outcomeId: attachment.outcomeId, resourceId: attachment.resourceId } });
});
