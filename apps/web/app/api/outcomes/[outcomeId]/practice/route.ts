import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { outcomePracticeWayIn } from "@/lib/learning/schemas";
import { admitAiSession, LearningError } from "@/lib/learning/service";
import { createPractice, createStraightPractice, getOpenPractice } from "@/lib/learning/practice-service";
import { runAndSavePractice } from "@/lib/learning/practice-run";

/** 120 s: Straight to practice runs the Route's search, its plan and its fact-check in this request. */
export const maxDuration = 120;

/** Where the learner came in (absent: the workspace's practice card), the concepts they chose, and the video when it was one. */
const body = z
  .object({
    conceptKeys: z.array(z.string()).max(40).default([]),
    from: outcomePracticeWayIn.default("workspace"),
    resourceId: z.string().min(1).optional(),
  })
  .strict();

/**
 * Practise on one outcome. Admitted against the allowance before anything
 * else; then (on Straight to practice, after planning the outcome first) the
 * first problem is set and the session waits on the learner. An open session
 * on the outcome is carried on instead of starting a second.
 */
export const POST = route(async (req: Request, ctx: { params: Promise<{ outcomeId: string }> }) => {
  const learner = await requireLearner();
  const { outcomeId } = await ctx.params;
  const parsed = body.safeParse((await req.json().catch(() => null)) ?? {});
  if (!parsed.success) throw new LearningError("That isn't a way into practice.", 400);
  const { conceptKeys, from, resourceId } = parsed.data;
  if (from === "video" && !resourceId) throw new LearningError("Which video was it?", 400);
  const existing = await getOpenPractice(learner.id, outcomeId);
  if (existing) return NextResponse.json({ id: existing.id });
  await admitAiSession(learner, "practice");
  const row =
    from === "straight"
      ? await createStraightPractice(learner, outcomeId)
      : await createPractice(learner.id, outcomeId, conceptKeys, from === "video" ? { kind: from, resourceId: resourceId! } : { kind: from });
  await runAndSavePractice(learner, row, { type: "start" });
  return NextResponse.json({ id: row.id });
});
