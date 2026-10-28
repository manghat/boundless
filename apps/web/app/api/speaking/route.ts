import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { LearningError } from "@/lib/learning/service";
import { startListening } from "@/lib/learning/speaking-service";

/** The section's own words (its question, Fact, stop and outcome), to bias transcription towards. */
const body = z.object({ terms: z.array(z.string().max(1000)).max(12) });

/** Start listening for one section: a live token for the browser, or null when only the fallback is available. */
export const POST = route(async (req: Request) => {
  const learner = await requireLearner();
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new LearningError("That isn't something to listen for.", 400);
  return NextResponse.json(await startListening(learner, parsed.data.terms));
});
