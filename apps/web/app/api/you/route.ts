import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { clearLearnerContext, saveLearnerContext, setAutoAdd } from "@/lib/learning/learner-context-service";
import { LearningError } from "@/lib/learning/service";

/** The page's autosave. The limits are the service's, whatever the page let through. */
const save = z.object({ text: z.string().max(100_000), version: z.string().max(40).nullable(), pasted: z.boolean().optional() });

export const PUT = route(async (req: Request) => {
  const learner = await requireLearner();
  const body = save.safeParse(await req.json().catch(() => null));
  if (!body.success) throw new LearningError("That didn't reach me in one piece. Try again.", 400);
  return NextResponse.json({ context: await saveLearnerContext(learner.id, body.data) });
});

/** The "Add these without asking" switch. */
export const PATCH = route(async (req: Request) => {
  const learner = await requireLearner();
  const body = z.object({ autoAdd: z.boolean() }).safeParse(await req.json().catch(() => null));
  if (!body.success) throw new LearningError("That didn't reach me in one piece. Try again.", 400);
  return NextResponse.json({ context: await setAutoAdd(learner.id, body.data.autoAdd) });
});

/** Clear everything. */
export const DELETE = route(async () => {
  const learner = await requireLearner();
  return NextResponse.json({ context: await clearLearnerContext(learner.id) });
});
