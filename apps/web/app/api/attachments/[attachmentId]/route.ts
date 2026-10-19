import { NextResponse } from "next/server";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { detachResource } from "@/lib/learning/service";

/** Resource Detachment: leaves the workspace, keeps the resource on the learner's desk and the map as it is. */
export const DELETE = route(async (_req: Request, ctx: { params: Promise<{ attachmentId: string }> }) => {
  const learner = await requireLearner();
  const { attachmentId } = await ctx.params;
  await detachResource(learner.id, attachmentId);
  return NextResponse.json({ ok: true });
});
