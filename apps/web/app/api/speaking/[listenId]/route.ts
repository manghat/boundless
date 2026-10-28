import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { LearningError } from "@/lib/learning/service";
import { fileListening } from "@/lib/learning/speaking-service";

const body = z.object({ seconds: z.number().min(0).max(3600).nullable() });

/** File a section's listening when the learner moves on, charging the seconds it listened. */
export const POST = route(async (req: Request, ctx: { params: Promise<{ listenId: string }> }) => {
  const learner = await requireLearner();
  const { listenId } = await ctx.params;
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new LearningError("That isn't a listening to file.", 400);
  await fileListening(learner.id, listenId, parsed.data.seconds);
  return NextResponse.json({ ok: true });
});
