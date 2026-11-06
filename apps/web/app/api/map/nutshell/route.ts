import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { changeNutshell } from "@/lib/learning/map-service";
import { NUTSHELL_MAX_CHARS } from "@/lib/learning/nutshell";
import { LearningError } from "@/lib/learning/service";

const conceptId = z.string().min(1).max(200);
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("edit"), conceptId, text: z.string().trim().min(1).max(NUTSHELL_MAX_CHARS) }),
  z.object({ action: z.literal("remove"), conceptId }),
  z.object({ action: z.literal("bring-back"), conceptId }),
]);

/** The learner edits a kept Nutshell (saved as written, never re-judged), removes it, or brings it back. */
export const POST = route(async (req: Request) => {
  const learner = await requireLearner();
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) throw new LearningError(`A nutshell holds between 1 and ${NUTSHELL_MAX_CHARS} characters.`, 400);
  await changeNutshell(learner.id, body.data);
  return NextResponse.json({ ok: true });
});
