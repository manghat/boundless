/**
 * The Living Map's visual language, in one place: how progress, coverage,
 * role and relationship are encoded — and how we say each in words.
 *
 * Encoding rules (colour is never alone):
 *   progress  → how full the node is   (empty · a seed · half-grown · full & glowing)
 *   coverage  → the ring around it     (solid = covered · open arc = partly · dashed dusk = a gap)
 *   role      → size + position        (goal at the heart · before · beyond)
 *   relation  → line style + arrowhead
 */
import type { BloomLevel, MapNode, MapNodeRole, ProgressState, RelationshipType } from "@/lib/learning/schemas";

export const STATE_ORDER: ProgressState[] = ["not-yet", "in-view", "engaged", "demonstrated"];

export const STATE_COPY: Record<ProgressState, { label: string; gloss: string; fill: number }> = {
  "not-yet": { label: "Not yet", gloss: "It's on your map, waiting for you.", fill: 0 },
  "in-view": { label: "In view", gloss: "A resource you've attached covers this.", fill: 0.3 },
  engaged: { label: "Engaged", gloss: "You've spent real time with it.", fill: 0.62 },
  demonstrated: { label: "Demonstrated", gloss: "You've shown it, in your own words.", fill: 1 },
};

/** Tailwind classes for a node's body disc (fill + outline) by progress and gap. */
export function bodyClass(state: ProgressState, showGap: boolean): string {
  if (showGap) return "fill-dusk-wash stroke-dusk";
  switch (state) {
    case "not-yet":
      return "fill-paper-raised stroke-ink-faint";
    case "in-view":
      return "fill-living-wash stroke-living/60";
    case "engaged":
      return "fill-living-wash stroke-living";
    case "demonstrated":
      return "fill-living-wash stroke-living-bright";
  }
}

/** Tailwind fill class for the growing inner disc. */
export function innerClass(state: ProgressState): string {
  return state === "in-view" ? "fill-living/45" : state === "engaged" ? "fill-living/85" : "fill-living";
}

export const ROLE_COPY: Record<MapNodeRole, string> = {
  goal: "Where you're headed",
  core: "Core to this",
  prerequisite: "Comes before",
  supporting: "Supporting idea",
  "next-level": "Beyond this outcome",
};

export const BLOOM_ORDER: BloomLevel[] = ["remember", "understand", "apply", "analyze", "evaluate", "create"];
export const BLOOM_COPY: Record<BloomLevel, string> = {
  remember: "Recall",
  understand: "Understand",
  apply: "Apply",
  analyze: "Analyze",
  evaluate: "Evaluate",
  create: "Create",
};

export function coverageCopy(coverage: MapNode["coverage"], isGap: boolean): { label: string; body: string } {
  if (coverage === "covered" && !isGap) return { label: "Covered", body: "What you've attached teaches this well." };
  if (coverage === "partial") return { label: "Partly covered", body: "What you've attached touches this — expect to fill in some of it yourself." };
  return {
    label: "A gap",
    body: "Nothing you've attached covers this yet. A challenge, or another resource, could close it.",
  };
}

export type EdgeStyle = {
  /** Caption shown on an active node's edges. */
  caption: string;
  width: number;
  /** Tailwind stroke class (colour + opacity). */
  stroke: string;
  /** SVG dasharray, if any. */
  dash?: string;
  cap: "round" | "butt";
  arrow: boolean;
  /** Plain-language key for the legend. */
  legend: string;
};

export const EDGE_STYLE: Record<RelationshipType, EdgeStyle> = {
  prerequisite: { caption: "comes before", width: 1.5, stroke: "stroke-ink-soft/70", cap: "round", arrow: true, legend: "Needed first" },
  "part-of": { caption: "part of", width: 3.2, stroke: "stroke-living/35", cap: "round", arrow: false, legend: "Part of" },
  supports: { caption: "supports", width: 1.1, stroke: "stroke-ink-faint/80", cap: "round", arrow: true, legend: "Helps" },
  "adjacent-to": { caption: "related", width: 1.4, stroke: "stroke-ink-faint/70", dash: "0.1 5", cap: "round", arrow: false, legend: "Related" },
  "next-level": { caption: "leads on to", width: 1.5, stroke: "stroke-dusk/80", dash: "7 6", cap: "butt", arrow: true, legend: "Leads onward" },
};

export const EDGE_ORDER: RelationshipType[] = ["prerequisite", "part-of", "supports", "adjacent-to", "next-level"];

/** How an edge reads from the point of view of one of its ends. */
export function relationPhrase(type: RelationshipType, selfIsFrom: boolean): string {
  switch (type) {
    case "prerequisite":
      return selfIsFrom ? "Needed for" : "Builds on";
    case "part-of":
      return selfIsFrom ? "Part of" : "Includes";
    case "supports":
      return selfIsFrom ? "Supports" : "Supported by";
    case "adjacent-to":
      return "Related to";
    case "next-level":
      return selfIsFrom ? "Leads on to" : "Goes beyond";
  }
}

export function nodeAriaLabel(node: MapNode, state: ProgressState, isGap: boolean, heldUp = false): string {
  const cov = coverageCopy(node.coverage, isGap).label.toLowerCase();
  const held = heldUp && state === "demonstrated" ? " Held up." : "";
  return `${node.label}. ${ROLE_COPY[node.role]}. ${STATE_COPY[state].label}.${held} ${cov}.`;
}
