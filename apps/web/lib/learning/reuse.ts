import type { ResourceUnderstanding } from "./schemas";

/*
 * Video slugs are permanent (#296). Once a video has a ready understanding,
 * its concept and Fact ids, `(externalId, slug)`, are what learner concepts,
 * Facts, shared fixes and Common Ground key on, so they are never changed,
 * deleted or reused: nothing understands a ready video again in place, and a
 * later run for the same video yields to the copy already held. A failed or
 * interrupted run hands out no slugs. Carrying slugs over to a deliberate
 * re-understanding is decided but not built.
 */

/** The parts of a resource row that decide whether its understanding can be copied. */
export type ReusableCandidate = {
  status: "new" | "understanding" | "ready" | "failed";
  understanding: ResourceUnderstanding | null;
  model: string | null;
  durationSeconds: number | null;
};

/**
 * From rows for the same video (any learner), the understanding another
 * learner can reuse: ready with an understanding present. New, in-progress
 * and failed rows never block a fresh watch.
 */
export function pickReusable<T extends ReusableCandidate>(rows: T[]): (T & { understanding: ResourceUnderstanding }) | null {
  const hit = rows.find((r) => r.status === "ready" && r.understanding);
  return (hit as (T & { understanding: ResourceUnderstanding }) | undefined) ?? null;
}

/**
 * What a finished run stores on a learner's row (#296): the video's ready copy
 * when one exists, so its slugs stay the ones learners hold, else the fresh
 * understanding. Null when the row is already ready: it is never replaced.
 * `first` is true only for the fresh understanding: the video's first ready one.
 */
export function settleUnderstanding(
  own: Pick<ReusableCandidate, "status">,
  copies: ReusableCandidate[],
  fresh: { understanding: ResourceUnderstanding; model: string },
): { understanding: ResourceUnderstanding; model: string | null; first: boolean } | null {
  if (own.status === "ready") return null;
  const held = pickReusable(copies);
  return held ? { understanding: held.understanding, model: held.model, first: false } : { ...fresh, first: true };
}
