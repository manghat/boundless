/**
 * Focused attachments: a resource added from a Resource Candidate is there to
 * close one gap by watching one window of it. The plan prompt is told so; this
 * makes the saved plan honour it whatever the model wrote. Pure — tested.
 */
import { clock } from "./finder";
import type { AttachmentFocus, OutcomePlan, ResourceSegment } from "./schemas";

type Window = AttachmentFocus["window"];

/** Seconds of a segment that fall inside the window. */
export function overlap(seg: Pick<ResourceSegment, "start" | "end">, w: Window): number {
  return Math.max(0, Math.min(seg.end, w.end) - Math.max(seg.start, w.start));
}

export function outsideWindowGuidance(w: Window): string {
  return `Outside the ${clock(w.start)}–${clock(w.end)} stretch you added this for, so it’s safe to skip.`;
}

/**
 * - Segments that don't touch the window become 'skip', with an honest reason
 *   when the model hadn't already given one.
 * - The queue leads with the window: items about segments inside it move to
 *   the front, everything else keeps its order behind them.
 * - The gap's node is at least partly covered: the window was checked to close it.
 */
export function focusPlan(plan: OutcomePlan, segments: readonly ResourceSegment[], focus: AttachmentFocus): OutcomePlan {
  const w = focus.window;
  const inside = (index: number | null) => index !== null && segments[index] !== undefined && overlap(segments[index]!, w) > 0;

  const planSegments = plan.segments.map((s) => {
    const seg = segments[s.index];
    if (!seg || overlap(seg, w) > 0 || s.fit === "skip") return s;
    return { ...s, fit: "skip" as const, guidance: outsideWindowGuidance(w) };
  });

  const lead = plan.queue.filter((q) => inside(q.segmentIndex));
  const queue = [...lead, ...plan.queue.filter((q) => !lead.includes(q))];

  const nodeId = focus.gap.nodeId;
  const nodes = plan.map.nodes.map((n) => (n.id === nodeId && n.coverage === "not-covered" ? { ...n, coverage: "partial" as const } : n));

  return { ...plan, segments: planSegments, queue, map: { ...plan.map, nodes } };
}

/** Identity of a gap across an outcome: the plan that raised it, then its id within that plan. */
export function gapKey(attachmentId: string, gapId: string): string {
  return `${attachmentId}:${gapId}`;
}

/** The attachment, if any, that was added to close this gap. */
export function coveringAttachment<T extends { focus: AttachmentFocus | null }>(attachments: readonly T[], sourceAttachmentId: string, gapId: string): T | undefined {
  return attachments.find((a) => a.focus?.sourceAttachmentId === sourceAttachmentId && a.focus.gapId === gapId);
}

/** A queue entry as the outcome sees it: which attachment it belongs to, and the segment it points at. */
export type OutcomeQueueEntry = { attachmentId: string | null; item: { segmentIndex: number | null } };

/**
 * Across the outcome's queue, a focused attachment's window leads: entries
 * about segments inside it move to the front, in queue order; every other
 * entry keeps its relative order behind them. Repairs go in front of this.
 */
export function withFocusedWindowsFirst<T extends OutcomeQueueEntry>(
  queue: readonly T[],
  attachments: readonly { id: string; focus: AttachmentFocus | null; segments: readonly ResourceSegment[] }[],
): T[] {
  const byId = new Map(attachments.map((a) => [a.id, a]));
  const leads = (e: T) => {
    const a = e.attachmentId ? byId.get(e.attachmentId) : undefined;
    const seg = a?.focus && e.item.segmentIndex !== null ? a.segments[e.item.segmentIndex] : undefined;
    return Boolean(seg && overlap(seg, a!.focus!.window) > 0);
  };
  return [...queue.filter(leads), ...queue.filter((e) => !leads(e))];
}
