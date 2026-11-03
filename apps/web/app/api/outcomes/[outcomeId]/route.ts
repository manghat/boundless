import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { outcomePurpose, statementParts } from "@/lib/learning/outcome-statement";
import { LearningError, refineOutcome } from "@/lib/learning/service";

const refineBody = z
  .object({
    label: z.string().trim().min(3, "Give it a few more words.").max(200, "Keep it under 200 characters.").optional(),
    purpose: outcomePurpose.nullable().optional(),
    statement: statementParts.omit({ entry: true }).optional(),
  })
  .refine((b) => b.label !== undefined || b.purpose !== undefined || b.statement !== undefined, "Nothing to change.");

/**
 * A workspace edit. A new headline on an articulated outcome is a rewording
 * (nothing goes stale); new parts are an Outcome Refinement (plans go stale,
 * never auto-recomputed); purpose stales nothing. On a legacy outcome a new
 * headline stays a refinement, as before.
 */
export const PATCH = route(async (req: Request, ctx: { params: Promise<{ outcomeId: string }> }) => {
  const learner = await requireLearner();
  const { outcomeId } = await ctx.params;
  const parsed = refineBody.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new LearningError(parsed.error.issues[0]?.message ?? "That wording didn't come through.");
  await refineOutcome(learner.id, outcomeId, parsed.data);
  return NextResponse.json({ label: parsed.data.label ?? null });
});
