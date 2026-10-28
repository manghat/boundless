import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { calibration, outcomeCandidate } from "@/lib/learning/schemas";
import { openOutcome } from "@/lib/learning/service";

/**
 * Open a Learning Outcome: the learner's words + calibration, from a
 * resource, or goal-first with no resource (built against today's Outcome
 * Statement shape until goal-first statements land, #136).
 */
export const POST = route(async (req: Request) => {
  const learner = await requireLearner();
  const input = z
    .object({
      resourceId: z.string().nullable().default(null),
      label: z.string().min(3).max(200),
      origin: outcomeCandidate.nullable().default(null),
      calibration,
    })
    .parse(await req.json());
  const ids = await openOutcome(learner.id, input);
  return NextResponse.json(ids);
});
