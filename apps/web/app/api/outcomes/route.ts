import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { calibration, outcomeCandidate } from "@/lib/learning/schemas";
import { confirmFlags, outcomePurpose, statementParts } from "@/lib/learning/outcome-statement";
import { openOutcome } from "@/lib/learning/service";

/**
 * Open a Learning Outcome: the learner's words (the headline) + calibration,
 * from a resource, or goal-first with no resource. With `statement` its parts
 * are saved as version 1; without, it opens as a legacy outcome. The
 * Outcome Reflection sends its confirm flags too (#257).
 */
export const POST = route(async (req: Request) => {
  const learner = await requireLearner();
  const input = z
    .object({
      resourceId: z.string().nullable().default(null),
      label: z.string().min(3).max(200),
      origin: outcomeCandidate.nullable().default(null),
      calibration,
      statement: statementParts.nullable().default(null),
      purpose: outcomePurpose.nullable().default(null),
      /** From the Outcome Reflection: flags only, recorded as OutcomeStatementConfirmed. */
      confirm: confirmFlags.strict().nullable().default(null),
    })
    .parse(await req.json());
  const ids = await openOutcome(learner.id, input);
  return NextResponse.json(ids);
});
