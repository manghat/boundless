/**
 * PROTOTYPE (throwaway) — the whole map's view settings.
 * A per-learner *view* preference: it changes what is drawn, never the map's data.
 * (In the product this would be a small per-learner preferences row; here it is localStorage.)
 */
import type { ProgressState } from "@/lib/learning/schemas";
import { CONCEPTS, CONCEPT_BY_ID, EDGES, type Confidence } from "./data";
import type { Variant } from "./layouts";

export type LinkMode = "always" | "tap" | "never";
export type Settings = {
  hiddenOutcomes: string[];
  states: Record<ProgressState, boolean>;
  confidence: Record<Confidence, boolean>;
  labels: boolean;
  /** Draw reasoning chains (premises ∧ … ⇒ conclusion) and open a tapped idea into its facts. */
  reasoning: boolean;
  sizeByFacts: boolean;
  /** null = the lens's own default (Threads is quiet until asked; Pillars and Petals always show them). */
  links: LinkMode | null;
  spacing: number;
  pull: number;
  /** Local-graph depth around the selected concept; 0 = the whole map. */
  depth: 0 | 1 | 2 | 3;
};

export const DEFAULTS: Settings = {
  hiddenOutcomes: [],
  states: { "not-yet": true, "in-view": true, engaged: true, demonstrated: true },
  confidence: { foggy: true, sketched: true, charted: true },
  labels: true,
  reasoning: true,
  sizeByFacts: false,
  links: null,
  spacing: 1,
  pull: 0,
  depth: 0,
};

export const linkMode = (s: Settings, lens: Variant): LinkMode => s.links ?? (lens === "C" ? "tap" : "always");
export const isDefault = (s: Settings) => JSON.stringify(s) === JSON.stringify(DEFAULTS);

const KEY = "broadly-proto-whole-map-settings";
const LENS_KEY = "broadly-proto-whole-map-lens";

export function loadSettings(): Settings {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return raw ? { ...DEFAULTS, ...raw, states: { ...DEFAULTS.states, ...raw.states }, confidence: { ...DEFAULTS.confidence, ...raw.confidence } } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}
export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}
export function loadLens(): Variant | null {
  try {
    const v = localStorage.getItem(LENS_KEY);
    return v === "A" || v === "B" || v === "C" ? v : null;
  } catch {
    return null;
  }
}
export function saveLens(v: Variant) {
  try {
    localStorage.setItem(LENS_KEY, v);
  } catch {}
}

const adj = (() => {
  const m = new Map<string, string[]>();
  const add = (a: string, b: string) => m.set(a, [...(m.get(a) ?? []), b]);
  for (const e of EDGES) (add(e.from, e.to), add(e.to, e.from));
  for (const c of CONCEPTS) if (c.stackWith) add(c.id, c.stackWith);
  return m;
})();

/** Ideas within `depth` hops of `from` (links of every kind, Stacks included). */
export function withinDepth(from: string, depth: number) {
  const seen = new Set([from]);
  let ring = [from];
  for (let d = 0; d < depth; d++) {
    const next: string[] = [];
    for (const id of ring) for (const n of adj.get(id) ?? []) if (!seen.has(n)) (seen.add(n), next.push(n));
    ring = next;
  }
  return seen;
}

/** What is drawn. Hiding an outcome only hides: an idea held by a still-visible outcome stays. */
export function visibleSet(s: Settings, selected: string | null) {
  const hidden = new Set(s.hiddenOutcomes);
  const local = s.depth > 0 && selected ? withinDepth(selected, s.depth) : null;
  const vis = new Set<string>();
  for (const c of CONCEPTS) {
    if (c.outcomes.every((o) => hidden.has(o))) continue;
    if (!s.states[c.state] || !s.confidence[c.confidence]) continue;
    if (local && !local.has(c.id)) continue;
    vis.add(c.id);
  }
  return vis;
}
export const hasConcept = (id: string) => CONCEPT_BY_ID.has(id);
