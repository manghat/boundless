import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { clearLearnerContext, saveLearnerContext, setAutoAdd } from "@/lib/learning/learner-context-service";
import { LearningError } from "@/lib/learning/service";
import { db } from "@/lib/db";
import { deleteLearnerRecord } from "@/lib/learning/record-export";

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

const parse = (raw: string): unknown => {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

/**
 * With no body:clear the Learner Context (the page's "Clear everything").
 * With `{ "confirm": "delete" }`: delete the learner's whole record, the user
 * row and everything that cascades from it. The client signs out after.
 */
export const DELETE = route(async (req?: Request) => {
  const learner = await requireLearner();
  const raw = (await req?.text().catch(() => "")) ?? "";
  if (!raw.trim()) return NextResponse.json({ context: await clearLearnerContext(learner.id) });
  const body = z.object({ confirm: z.literal("delete") }).safeParse(parse(raw));
  if (!body.success) throw new LearningError("To delete everything, type delete to confirm.", 400);
  await deleteLearnerRecord(db, learner.id);
  return NextResponse.json({ deleted: true });
});
