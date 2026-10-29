/**
 * Untangle it on a video outcome's gaps. A Prerequisite or Coverage Gap can be
 * taught in the outcome's one Untangle, its Route pre-filled from the gaps
 * with the tapped one first. Gap, Untangle and video segment link both ways:
 * the gap shows its Untangle, and once taught the Untangle points back to the
 * moment in the video that will now land. A taught gap stays, drawn untangled.
 * Pure.
 */
import { clock } from "./finder";
import type { GapType, MapEdge, ResourceSegment } from "./schemas";
import { stopStatus, type UntangleGap, type UntangleState } from "./untangle";

const UNTANGLEABLE: GapType[] = ["prerequisite", "coverage"];

type PocketLike = {
  key: string;
  attachmentId: string;
  nodeId: string | null;
  type?: GapType;
  title: string;
  description?: string;
  closureTarget?: string;
};

/**
 * The gap as an Untangle fills it, or null when it isn't a kind an Untangle
 * teaches. It goes back to the first stretch of the video that leans on the
 * gap's concept, or failing that, where the concept itself comes up.
 */
export function untangleGap(gap: PocketLike, video: { segments: ResourceSegment[]; edges: MapEdge[] }): UntangleGap | null {
  if (!gap.type || !UNTANGLEABLE.includes(gap.type)) return null;
  return {
    key: gap.key,
    kind: gap.type as UntangleGap["kind"],
    title: gap.title,
    description: gap.description ?? "",
    closureTarget: gap.closureTarget ?? "",
    conceptKey: gap.nodeId,
    back: gap.nodeId ? backMoment(gap.attachmentId, gap.nodeId, video) : null,
  };
}

function backMoment(attachmentId: string, conceptKey: string, { segments, edges }: { segments: ResourceSegment[]; edges: MapEdge[] }) {
  const leaning = new Set(edges.filter((e) => e.from === conceptKey && e.type === "prerequisite").map((e) => e.to));
  const at =
    segments.find((s) => s.conceptIds.some((id) => leaning.has(id))) ?? segments.find((s) => s.conceptIds.includes(conceptKey));
  return at ? { attachmentId, at: Math.round(at.start) } : null;
}

/** One Untangle per outcome: its gaps, the tapped one first. */
export function gapsToUntangle(tappedKey: string, gaps: UntangleGap[]): UntangleGap[] {
  const tapped = gaps.filter((g) => g.key === tappedKey);
  return [...tapped, ...gaps.filter((g) => g.key !== tappedKey)];
}

export type GapUntangle = { href: string; status: "untangling" | "untangled" };

function untangled(state: UntangleState, gap: UntangleGap): boolean {
  if (state.status === "closed") return true;
  if (!gap.conceptKey || !state.confirmed) return false;
  return ["taught", "held", "found"].includes(stopStatus(state, gap.conceptKey)) && state.routes.at(-1)!.stops.some((s) => s.key === gap.conceptKey);
}

/** How a gap links to the outcome's Untangle, or null when the Untangle wasn't opened for it. */
export function gapUntangle(state: UntangleState, gapKey: string): GapUntangle | null {
  const gap = state.gaps?.find((g) => g.key === gapKey);
  if (!gap) return null;
  return { href: `/o/${state.outcomeId}/untangle/${state.id}`, status: untangled(state, gap) ? "untangled" : "untangling" };
}

/** Each gap the outcome's Untangle was opened for, keyed by gap. */
export function gapUntangles(state: UntangleState | null): Record<string, GapUntangle> {
  if (!state) return {};
  return Object.fromEntries((state.gaps ?? []).map((g) => [g.key, gapUntangle(state, g.key)!]));
}

/** The right moment for each kind: a Prerequisite Gap before watching, a Coverage Gap at the close. Untangled gaps aren't offered again. */
export function gapsToOffer(gaps: UntangleGap[], moment: "before" | "close", untangles: Record<string, GapUntangle>): UntangleGap[] {
  const kind: UntangleGap["kind"] = moment === "before" ? "prerequisite" : "coverage";
  return gaps.filter((g) => g.kind === kind && untangles[g.key]?.status !== "untangled");
}

export type BackLink = { gapKey: string; title: string; href: string; label: string };

/** From the Untangle back to the video, once a gap is untangled: "Back to 4:12, it'll land now". */
export function backLinks(state: UntangleState): BackLink[] {
  return (state.gaps ?? []).flatMap((g) =>
    g.back && untangled(state, g)
      ? [{ gapKey: g.key, title: g.title, href: `/o/${state.outcomeId}/watch/${g.back.attachmentId}?t=${g.back.at}`, label: `Back to ${clock(g.back.at)}, it'll land now` }]
      : [],
  );
}
