import { NextResponse } from "next/server";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { LearningError } from "@/lib/learning/service";
import { transcribeFallback } from "@/lib/learning/speaking-service";

export const maxDuration = 60;

/** 120 s of 16 kHz PCM16 plus a header, with a little room. */
const MAX_BYTES = 4_000_000;

/**
 * The fallback when live listening fails: the browser sends the section's
 * clip as a WAV body, and gets the words back. The audio is never stored.
 */
export const POST = route(async (req: Request, ctx: { params: Promise<{ listenId: string }> }) => {
  const learner = await requireLearner();
  const { listenId } = await ctx.params;
  const wav = new Uint8Array(await req.arrayBuffer());
  if (wav.byteLength === 0 || wav.byteLength > MAX_BYTES) throw new LearningError("That recording didn't come through. Typing works just the same.", 413);
  return NextResponse.json({ text: await transcribeFallback(learner.id, listenId, wav) });
});
