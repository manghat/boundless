import { NextResponse } from "next/server";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { admitAiSession, createUntangle, getOutcomeUntangle } from "@/lib/learning/service";
import { runAndSave } from "@/app/api/untangles/run";

export const maxDuration = 60;

/**
 * Start from the ground: one Untangle per outcome. A new one is admitted
 * against the allowance before anything else, then Broadly plans the Route,
 * and the session waits for the learner to confirm it.
 */
export const POST = route(async (_req: Request, ctx: { params: Promise<{ outcomeId: string }> }) => {
  const learner = await requireLearner();
  const { outcomeId } = await ctx.params;
  const existing = await getOutcomeUntangle(learner.id, outcomeId);
  if (existing) return NextResponse.json({ id: existing.id });
  await admitAiSession(learner, "untangle");
  const row = await createUntangle(learner.id, outcomeId);
  await runAndSave(learner, row, { type: "start" });
  return NextResponse.json({ id: row.id });
});
