import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { newId } from "@/lib/id";
import { untangleTutor } from "@/lib/ai/untangle-tutor";
import { admitAiSession, createPractice, createStraightPractice, getOpenPractice, LearningError, recordAiCall, type OutcomePracticeFrom } from "@/lib/learning/service";
import { runAndSavePractice } from "@/app/api/practice/run";

export const maxDuration = 60;

/**
 * Where the learner came in. `workspace` is the practice card; `map` the
 * concepts tapped on the map; `video` right after watching one; `taught` right
 * after an Untangle's teaching; `due` "Worth revisiting" on one outcome;
 * `straight` the Straight to practice First Move. `due: true` is the older
 * spelling of `from: "due"`.
 */
const body = z.object({
  conceptKeys: z.array(z.string()).max(40).default([]),
  from: z.enum(["workspace", "map", "video", "taught", "due", "straight"]).optional(),
  resourceId: z.string().min(1).optional(),
  due: z.boolean().default(false),
});

/**
 * Practise on one outcome. Admitted against the allowance before anything
 * else; then (on Straight to practice, after planning the outcome first) the
 * first problem is set and the session waits on the learner. An open session
 * on the outcome is carried on instead of starting a second.
 */
export const POST = route(async (req: Request, ctx: { params: Promise<{ outcomeId: string }> }) => {
  const learner = await requireLearner();
  const { outcomeId } = await ctx.params;
  const existing = await getOpenPractice(learner.id, outcomeId);
  if (existing) return NextResponse.json({ id: existing.id });
  const parsed = body.safeParse((await req.json().catch(() => null)) ?? {});
  if (!parsed.success) throw new LearningError("That isn't a way into practice.", 400);
  const { conceptKeys, resourceId, due } = parsed.data;
  const kind = parsed.data.from ?? (due ? "due" : "workspace");
  if (kind === "video" && !resourceId) throw new LearningError("Which video was it?", 400);
  await admitAiSession(learner, "practice");
  let row;
  if (kind === "straight") {
    // The planning call is metered against the session it plans for.
    const id = newId("prc");
    const planner = untangleTutor((call) => recordAiCall(learner.id, "practice", call, { sessionId: id }));
    row = await createStraightPractice(learner.id, outcomeId, id, (c) => planner.planRoute(c));
  } else {
    const from: OutcomePracticeFrom = kind === "video" ? { kind, resourceId: resourceId! } : { kind };
    row = await createPractice(learner.id, outcomeId, conceptKeys, from);
  }
  await runAndSavePractice(learner, row, { type: "start" });
  return NextResponse.json({ id: row.id });
});
