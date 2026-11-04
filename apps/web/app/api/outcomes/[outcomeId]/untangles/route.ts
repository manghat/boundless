import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { admitAiSession, LearningError } from "@/lib/learning/service";
import { createUntangle, getOutcomeUntangle } from "@/lib/learning/untangle-service";
import { runAndSave } from "@/lib/learning/untangle-run";

/** 120 s: on the default First Move, the Route's search, its plan and its fact-check all run in this request. */
export const maxDuration = 120;

const gap = z.object({
  key: z.string().min(1),
  kind: z.enum(["prerequisite", "coverage"]),
  title: z.string().min(1),
  description: z.string(),
  closureTarget: z.string(),
  conceptKey: z.string().nullable(),
  back: z.object({ attachmentId: z.string().min(1), at: z.number().min(0) }).nullable(),
});

/**
 * How the Untangle opens: Start from the ground (the default) or Find your edge, which runs Edge Finding before the Route.
 * Untangle it on a video outcome's gaps sends them, the tapped one first, and the Route is pre-filled from them.
 */
const body = z.object({ move: z.enum(["from-the-ground", "find-your-edge"]).optional(), gaps: z.array(gap).max(12).optional() });

/**
 * Start from the ground or Find your edge: one Untangle per outcome. A new one is admitted
 * against the allowance before anything else, then Broadly plans the Route
 * (or, on Find your edge, the Edge Finding questions), and the session waits
 * on the learner.
 */
export const POST = route(async (req: Request, ctx: { params: Promise<{ outcomeId: string }> }) => {
  const learner = await requireLearner();
  const { outcomeId } = await ctx.params;
  const existing = await getOutcomeUntangle(learner.id, outcomeId);
  if (existing) return NextResponse.json({ id: existing.id });
  const parsed = body.safeParse((await req.json().catch(() => null)) ?? {});
  if (!parsed.success) throw new LearningError("That isn't a way to start an Untangle.", 400);
  await admitAiSession(learner, "untangle");
  const row = await createUntangle(learner.id, outcomeId, { findEdge: parsed.data.move === "find-your-edge", gaps: parsed.data.gaps ?? [] });
  await runAndSave(learner, row, { type: "start" });
  return NextResponse.json({ id: row.id });
});
