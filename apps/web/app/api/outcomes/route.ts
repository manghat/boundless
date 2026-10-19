import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { calibration, outcomeCandidate } from "@/lib/learning/schemas";
import { openOutcome } from "@/lib/learning/service";

/** Open a Learning Outcome from a resource: the learner's words + calibration. */
export const POST = route(async (req: Request) => {
  const learner = await requireLearner();
  const input = z
    .object({
      resourceId: z.string(),
      label: z.string().min(3).max(200),
      origin: outcomeCandidate.nullable(),
      calibration,
    })
    .parse(await req.json());
  const ids = await openOutcome(learner.id, input);
  return NextResponse.json(ids);
});
