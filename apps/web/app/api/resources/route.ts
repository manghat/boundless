import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { importResource } from "@/lib/learning/service";

/** Import a Learning Resource from a URL. Returns the resource (existing if already imported). */
export const POST = route(async (req: Request) => {
  const learner = await requireLearner();
  const { url } = z.object({ url: z.string().min(1) }).parse(await req.json());
  const resource = await importResource(learner.id, url);
  return NextResponse.json({ resource });
});
