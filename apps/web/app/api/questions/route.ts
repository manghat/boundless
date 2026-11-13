import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { admitAiSession, openOutcome } from "@/lib/learning/service";
import { createUntangle } from "@/lib/learning/untangle-service";

/**
 * First Question: a learner (often a guest, seconds old) asks what they're
 * wondering about, and Broadly starts teaching it. The question, in their own
 * words, names the outcome; no capability, Shown By or kind is asked for up
 * front. The Untangle is created here and planned by the page (a `resume`),
 * so the learner watches Broadly read up instead of waiting on a blank screen.
 * Admission runs first, so a refusal creates nothing.
 */
export const POST = route(async (req: Request) => {
  const learner = await requireLearner();
  const { question } = z.object({ question: z.string().trim().min(3).max(300) }).parse(await req.json());
  await admitAiSession(learner, "untangle");
  const { outcomeId } = await openOutcome(learner.id, {
    resourceId: null,
    label: question,
    origin: null,
    calibration: { familiarity: "new", intent: "curious" },
  });
  const row = await createUntangle(learner.id, outcomeId);
  return NextResponse.json({ id: row.id, outcomeId });
});
