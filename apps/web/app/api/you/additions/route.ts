import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { declineAddition, keepAddition } from "@/lib/learning/learner-context-service";
import { LearningError } from "@/lib/learning/service";

/** The session step whose proposal the learner answered: checked against what's stored, never trusted. */
const from = z.object({ kind: z.enum(["untangle", "practice"]), id: z.string().min(1).max(64), index: z.number().int().min(0).max(1000) });

const answer = z.discriminatedUnion("answer", [
  /** Keep, Edit then Keep, or Keep and add these without asking. */
  z.object({ answer: z.literal("keep"), from, text: z.string().max(2000), always: z.boolean().optional() }),
  /** No thanks. */
  z.object({ answer: z.literal("decline"), from }),
]);

/** The learner's answer to "Keep this in mind?". */
export const POST = route(async (req: Request) => {
  const learner = await requireLearner();
  const body = answer.safeParse(await req.json().catch(() => null));
  if (!body.success) throw new LearningError("That didn't reach me in one piece. Try again.", 400);
  if (body.data.answer === "decline") {
    await declineAddition(learner.id, body.data.from);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ addition: await keepAddition(learner.id, body.data.from, { text: body.data.text, always: !!body.data.always }) });
});
