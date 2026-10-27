import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { getAttachment, LearningError, recordPlayback, setResourceDuration } from "@/lib/learning/service";

/** A flush covers ~10s of playback; anything far longer is a client bug, not watching. */
const MAX_RANGE_SECONDS = 1800;

const seconds = z.number().finite().min(0).max(60 * 60 * 24);
const range = z.tuple([seconds, seconds]);

const body = z.object({
  /** Contiguous stretches watched since the last flush. */
  ranges: z.array(range).max(24).optional(),
  /** A single stretch — the original shape. */
  range: range.optional(),
  /** Where the playhead is now, for resuming. */
  position: seconds.optional(),
  /** The player's reported duration, to correct a resource whose length we don't know. */
  duration: z.number().finite().positive().max(60 * 60 * 24).optional(),
});

/**
 * Playback Activity from the Study View. The client sends watched ranges,
 * the current position, and (once) the true duration; this folds them into the
 * attachment's coverage and leaves watched marks. It is raw interaction, not
 * Learner Progress: it never moves Progress State.
 *
 * Called with `fetch(..., { keepalive })` and `navigator.sendBeacon`, so it
 * accepts both `application/json` and `text/plain` bodies.
 */
export const POST = route(async (req: Request, ctx: { params: Promise<{ attachmentId: string }> }) => {
  const learner = await requireLearner();
  const { attachmentId } = await ctx.params;

  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new LearningError("That playback update didn't make sense.", 400);
  const { ranges = [], range: single, position, duration } = parsed.data;
  if (single) ranges.push(single);

  const { attachment, resource } = await getAttachment(learner.id, attachmentId);

  if (duration && Math.abs((resource.durationSeconds ?? 0) - duration) > 2) {
    await setResourceDuration(learner.id, resource.id, duration);
  }

  const known = duration ?? resource.durationSeconds ?? null;
  const usable = ranges
    .map(([a, b]) => (a <= b ? ([a, b] as [number, number]) : ([b, a] as [number, number])))
    .map(([a, b]) => [a, known ? Math.min(b, known) : b] as [number, number])
    .filter(([a, b]) => b - a >= 1 && b - a <= MAX_RANGE_SECONDS);

  if (!usable.length && position === undefined) return NextResponse.json({ ok: true, coverage: attachment.coverage });
  // Watching leaves watched marks; the engaged offer comes back for the learner to answer.
  const { coverage, offer } = await recordPlayback(learner.id, attachmentId, usable, position ?? usable[usable.length - 1]?.[1]);
  return NextResponse.json({ ok: true, coverage, offer });
});
