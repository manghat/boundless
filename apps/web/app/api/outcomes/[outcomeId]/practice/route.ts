import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { admitAiSession, createPractice, getOpenPractice } from "@/lib/learning/service";
import { runAndSavePractice } from "@/app/api/practice/run";

export const maxDuration = 60;

const body = z.object({ conceptKeys: z.array(z.string()).max(40).default([]), due: z.boolean().default(false) });

/**
 * Practise from a workspace: the learner picks concepts, Broadly picks about
 * six met Facts; with `due` ("Worth revisiting" on the Desk), its due Facts. Admitted against the allowance before anything else; then
 * the first problem is set and the session waits on the learner. An open
 * session on the outcome is carried on instead of starting a second.
 */
export const POST = route(async (req: Request, ctx: { params: Promise<{ outcomeId: string }> }) => {
  const learner = await requireLearner();
  const { outcomeId } = await ctx.params;
  const existing = await getOpenPractice(learner.id, outcomeId);
  if (existing) return NextResponse.json({ id: existing.id });
  const parsed = body.safeParse(await req.json().catch(() => ({})));
  const { conceptKeys, due } = parsed.success ? parsed.data : { conceptKeys: [], due: false };
  await admitAiSession(learner, "practice");
  const row = await createPractice(learner.id, outcomeId, conceptKeys, { due });
  await runAndSavePractice(learner, row, { type: "start" });
  return NextResponse.json({ id: row.id });
});
