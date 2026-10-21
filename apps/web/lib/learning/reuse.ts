import type { ResourceUnderstanding } from "./schemas";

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
