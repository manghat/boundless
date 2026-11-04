import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { articulationTutor } from "@/lib/ai/articulation-tutor";
import { outcomePurpose } from "@/lib/learning/outcome-statement";
import { LearningError, recordAiCall } from "@/lib/learning/service";

export const maxDuration = 60;

const body = z.object({
  words: z.string().trim().min(3).max(200),
  capability: z.string().trim().min(3).max(200),
  shownBy: z.string().trim().min(3).max(200),
  purpose: outcomePurpose.nullable().default(null),
});

/**
 * Level re-inference (#258): one small call when the learner writes their
 * own Shown By. Recorded as `articulate` usage, outside the daily pool.
 */
export const POST = route(async (req: Request) => {
  const learner = await requireLearner();
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new LearningError("I couldn't read that.");
  const reply = await articulationTutor({ record: (call) => recordAiCall(learner.id, "articulate", call) }).reinfer(parsed.data);
  return NextResponse.json(reply);
});
