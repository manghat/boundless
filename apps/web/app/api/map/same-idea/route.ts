import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { LearningError } from "@/lib/learning/service";
import { settleSameIdea } from "@/lib/learning/map-service";

const Body = z.object({ aId: z.string().min(1), bId: z.string().min(1), verdict: z.enum(["same", "different", "unsure"]) });

/** The learner settles a Stack (same / different) or undoes a merge or a keep-apart (unsure: back to a Stack). */
export const POST = route(async (req: Request) => {
  const learner = await requireLearner();
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) throw new LearningError("Say which two ideas, and same, different or unsure.");
  await settleSameIdea(learner.id, body.data);
  return NextResponse.json({ ok: true });
});
