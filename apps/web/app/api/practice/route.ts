import { NextResponse } from "next/server";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { admitAiSession } from "@/lib/learning/service";
import { createDeskPractice, getOpenPractice } from "@/lib/learning/practice-service";
import { runAndSavePractice } from "@/lib/learning/practice-run";

export const maxDuration = 60;

/**
 * Practise from the Desk: one session on what's due, mixed across outcomes.
 * An open Desk session is carried on instead of starting a second; a new one
 * is admitted against the allowance before anything else.
 */
export const POST = route(async () => {
  const learner = await requireLearner();
  const existing = await getOpenPractice(learner.id, null);
  if (existing) return NextResponse.json({ id: existing.id });
  await admitAiSession(learner, "practice");
  const row = await createDeskPractice(learner.id);
  await runAndSavePractice(learner, row, { type: "start" });
  return NextResponse.json({ id: row.id });
});
