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
  slot: z.enum(["capability", "shownBy"]),
  words: z.string().trim().min(3).max(200),
  capability: z.string().trim().min(3).max(200),
  shownBy: z.string().trim().min(3).max(200).nullable(),
  purpose: outcomePurpose.nullable(),
  kind: bloomLevel.nullable(),
  current: z.string().trim().max(200).nullable(),
});

/**
 * One-slot mode after "Not quite" (#258): the kept parts and purpose go in
 * fixed, 2-3 alternatives come back for the reopened slot. Purpose is never
 * drafted. Recorded as `articulate` usage, outside the daily pool.
 */
export const POST = route(async (req: Request) => {
  const learner = await requireLearner();
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new LearningError("I couldn't read that. Try tapping the part again.");
  const reply = await articulationTutor({ record: (call) => recordAiCall(learner.id, "articulate", call) }).alternatives(parsed.data);
  return NextResponse.json(reply);
});
