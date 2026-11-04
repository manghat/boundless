import { failed, type ArticulationEvent, type ArticulationWork } from "@/lib/learning/articulation";

/** A route's reply as the event that answers the work, or the work's failure when the reply isn't what it asked for. */
export function workEvent(work: ArticulationWork, reply: unknown): ArticulationEvent {
  const r = (reply ?? {}) as Record<string, unknown>;
  if (work.type === "draft" && Array.isArray(r.drafts)) return { type: "drafted", request: work.request, reply: r as never };
  if (work.type === "alternatives" && Array.isArray(r.alternatives)) return { type: "alternatives", request: work.request, reply: r as never };
  if (work.type === "reinfer" && typeof r.bloom === "string") return { type: "reinferred", request: work.request, reply: r as never };
  return failed(work);
}
