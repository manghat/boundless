/**
 * The whole-map view preference: which lens, and how the tuning drawer is
 * set. Pure. It decides only what is drawn; the Learning Map it reads is
 * never changed by it.
 */
import type { WholeMap } from "./learner-map-read";
import { mapView, type MapLens, type MapLinkMode, type MapView, type MapViewSettings } from "./schemas";

export const DEFAULT_MAP_VIEW: MapView = mapView.parse({});

/** A stored preference, read safely: anything unrecognised falls back to its default. */
export function readMapView(raw: unknown): MapView {
  return mapView.parse(raw ?? {});
}

export function isDefaultSettings(s: MapViewSettings): boolean {
  return JSON.stringify(mapView.shape.settings.parse(s)) === JSON.stringify(DEFAULT_MAP_VIEW.settings);
}

/** Reasoning across outcomes: the learner's choice, else Threads stays quiet until tapped and the others always draw it. */
export function linkModeFor(s: MapViewSettings, lens: MapLens): MapLinkMode {
  return s.links ?? (lens === "threads" ? "tap" : "always");
}

/** Ideas within `depth` steps of reasoning of `from`, either way along a chain. */
export function withinDepth(whole: WholeMap, from: string, depth: number): Set<string> {
  const next = new Map<string, Set<string>>();
  const join = (a: string, b: string) => next.set(a, (next.get(a) ?? new Set()).add(b));
  for (const ch of whole.chains) for (const p of ch.premiseConceptIds) join(p, ch.conclusionConceptId), join(ch.conclusionConceptId, p);
  const seen = new Set([from]);
  let ring = [from];
  for (let d = 0; d < depth; d++) {
    ring = ring.flatMap((id) => [...(next.get(id) ?? [])].filter((n) => !seen.has(n) && seen.add(n)));
  }
  return seen;
}

/** What the drawer leaves drawn. Hiding an outcome only hides: an idea a still-visible outcome holds stays. */
export function visibleConcepts(whole: WholeMap, s: MapViewSettings, selected: string | null): Set<string> {
  const hidden = new Set(s.hiddenOutcomes);
  const states = new Set(s.hiddenStates);
  const confidence = new Set(s.hiddenConfidence);
  const local = s.depth > 0 && selected ? withinDepth(whole, selected, s.depth) : null;
  return new Set(
    whole.concepts
      .filter((c) => c.outcomeIds.some((o) => !hidden.has(o)) && !states.has(c.state) && !confidence.has(c.confidence) && (!local || local.has(c.id)))
      .map((c) => c.id),
  );
}
