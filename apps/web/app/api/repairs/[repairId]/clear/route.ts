import { NextResponse } from "next/server";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { clearRepair } from "@/lib/learning/service";

/** "I've cleared this up": the learner settles a Repair Activity themselves. */
export const POST = route(async (_req: Request, ctx: { params: Promise<{ repairId: string }> }) => {
  const learner = await requireLearner();
  const { repairId } = await ctx.params;
  await clearRepair(learner.id, repairId);
  return NextResponse.json({ ok: true });
});
