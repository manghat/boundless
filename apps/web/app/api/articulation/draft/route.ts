import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { articulationTutor } from "@/lib/ai/articulation-tutor";
import { bloomLevel } from "@/lib/learning/schemas";
import { outcomePurpose } from "@/lib/learning/outcome-statement";
import { LearningError, recordAiCall } from "@/lib/learning/service";

export const maxDuration = 60;

const body = z.object({
  words: z.string().trim().min(3).max(200),
  purpose: outcomePurpose.nullable(),
  kind: bloomLevel.nullable().default(null),
});

/**
 * The Outcome Reflection's draft call: 2-3 paired Shown By drafts for the
 * learner's words and purpose. Recorded as `articulate` usage, outside the
 * daily pool (spec #254, owner 2026-11-03), so it is never refused for a
 * spent allowance.
 */
export const POST = route(async (req: Request) => {
  const learner = await requireLearner();
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new LearningError("I couldn't read that. Try finishing the sentence again.");
  const reply = await articulationTutor({ record: (call) => recordAiCall(learner.id, "articulate", call) }).draft(parsed.data);
  return NextResponse.json(reply);
});
