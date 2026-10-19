import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { attachResource, LearningError } from "@/lib/learning/service";

/** Resource Attachment: make an imported resource part of this outcome. Its plan then streams and merges into the map. */
export const POST = route(async (req: Request, ctx: { params: Promise<{ outcomeId: string }> }) => {
  const learner = await requireLearner();
  const { outcomeId } = await ctx.params;
  const parsed = z.object({ resourceId: z.string().min(1) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new LearningError("Which resource should we attach?");
  const attachment = await attachResource(learner.id, outcomeId, parsed.data.resourceId);
  return NextResponse.json({ attachment: { id: attachment.id, outcomeId: attachment.outcomeId, resourceId: attachment.resourceId } });
});
