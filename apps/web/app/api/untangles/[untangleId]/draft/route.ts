import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { LearningError } from "@/lib/learning/service";
import { keepUntangleDraft } from "@/lib/learning/untangle-service";

const draft = z.object({
  step: z.number().int().min(0),
  field: z.enum(["hunch", "answer", "thinking"]),
  text: z.string().max(8000),
});

/** Keep what the learner is typing for the step in hand. No model work, no admission. */
export const PUT = route(async (req: Request, ctx: { params: Promise<{ untangleId: string }> }) => {
  const learner = await requireLearner();
  const { untangleId } = await ctx.params;
  const body = draft.safeParse(await req.json().catch(() => null));
  if (!body.success) throw new LearningError("That draft didn't come through.", 400);
  const kept = await keepUntangleDraft(learner.id, untangleId, body.data);
  return NextResponse.json({ kept });
});
