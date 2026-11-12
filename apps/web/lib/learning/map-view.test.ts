import { describe, expect, it } from "vitest";
import type { WholeMap, WholeMapConcept } from "./learner-map-read";
import { DEFAULT_MAP_VIEW, isDefaultSettings, linkModeFor, readMapView, visibleConcepts, withinDepth } from "./map-view";
import type { MapViewSettings } from "./schemas";

const concept = (id: string, outcomeIds: string[], more: Partial<WholeMapConcept> = {}): WholeMapConcept => ({
  id,
  key: id,
  label: id,
  definition: null,
  nutshell: null,
  canBringBack: false,
  outcomeIds,
  state: "not-yet",
  depth: 0,
  factIds: [],
  confidence: "foggy",
  ...more,
});
const chain = (id: string, premises: string[], conclusion: string) => ({ id, premiseFactIds: [], conclusionFactId: "", premiseConceptIds: premises, conclusionConceptId: conclusion, crossOutcome: false });

/** a → b → c → d along reasoning, with "shared" in both outcomes and "held" demonstrated. */
function whole(): WholeMap {
  return {
    outcomes: [
      { id: "o1", label: "One" },
      { id: "o2", label: "Two" },
    ],
    concepts: [
      concept("a", ["o1"]),
      concept("b", ["o1"]),
      concept("c", ["o1"]),
      concept("d", ["o1"]),
      concept("shared", ["o1", "o2"], { state: "engaged", confidence: "sketched" }),
      concept("held", ["o2"], { state: "demonstrated", confidence: "charted" }),
    ],
    facts: [],
    chains: [chain("ab", ["a"], "b"), chain("bc", ["b"], "c"), chain("cd", ["c"], "d")],
    levels: 1,
    sameIdea: {},
  };
}

const settings = (patch: Partial<MapViewSettings>): MapViewSettings => ({ ...DEFAULT_MAP_VIEW.settings, ...patch });
const shown = (s: MapViewSettings, selected: string | null = null) => [...visibleConcepts(whole(), s, selected)].sort();

describe("readMapView: a stored view preference, read safely", () => {
  it("opens on Pillars with nothing filtered when nothing is stored", () => {
    expect(readMapView(null)).toEqual(DEFAULT_MAP_VIEW);
    expect(DEFAULT_MAP_VIEW.lens).toBe("pillars");
  });

  it("keeps what it recognises and falls back to the default for anything it doesn't", () => {
    const view = readMapView({ lens: "kaleidoscope", settings: { labels: false, depth: 7, spacing: "wide", hiddenStates: ["engaged"] } });
    expect(view.lens).toBe("pillars");
    expect(view.settings).toEqual(settings({ labels: false, hiddenStates: ["engaged"] }));
    expect(readMapView({ lens: "threads", settings: "nonsense" })).toEqual({ lens: "threads", settings: DEFAULT_MAP_VIEW.settings });
  });

  it("knows an untouched drawer from a tuned one", () => {
    expect(isDefaultSettings(DEFAULT_MAP_VIEW.settings)).toBe(true);
    expect(isDefaultSettings(settings({ sizeByFacts: true }))).toBe(false);
  });
});

describe("linkModeFor: reasoning across outcomes", () => {
  it("is quiet until tapped on Threads and always drawn on the other lenses, unless the learner chose", () => {
    expect(linkModeFor(DEFAULT_MAP_VIEW.settings, "threads")).toBe("tap");
    expect(linkModeFor(DEFAULT_MAP_VIEW.settings, "pillars")).toBe("always");
    expect(linkModeFor(settings({ links: "never" }), "petals")).toBe("never");
  });
});

describe("visibleConcepts: what the tuning drawer leaves drawn", () => {
  it("draws everything by default", () => {
    expect(shown(DEFAULT_MAP_VIEW.settings)).toEqual(["a", "b", "c", "d", "held", "shared"]);
  });

  it("hides an outcome's ideas, but keeps an idea a still-visible outcome holds", () => {
    expect(shown(settings({ hiddenOutcomes: ["o1"] }))).toEqual(["held", "shared"]);
  });

  it("filters by how far the learner has got and by how sure Broadly is", () => {
    expect(shown(settings({ hiddenStates: ["not-yet"] }))).toEqual(["held", "shared"]);
    expect(shown(settings({ hiddenConfidence: ["foggy", "sketched"] }))).toEqual(["held"]);
  });

  it("narrows to the neighbourhood of a tapped idea when a depth is set", () => {
    expect(shown(settings({ depth: 1 }), "b")).toEqual(["a", "b", "c"]);
    expect(shown(settings({ depth: 2 }), "a")).toEqual(["a", "b", "c"]);
    expect(shown(settings({ depth: 2 }))).toHaveLength(6);
  });

  it("never changes the map it reads", () => {
    const map = whole();
    const before = JSON.stringify(map);
    visibleConcepts(map, settings({ hiddenOutcomes: ["o1", "o2"], depth: 3 }), "a");
    expect(JSON.stringify(map)).toBe(before);
  });
});

describe("withinDepth: ideas a few steps of reasoning away", () => {
  it("walks reasoning both ways", () => {
    expect([...withinDepth(whole(), "c", 1)].sort()).toEqual(["b", "c", "d"]);
    expect([...withinDepth(whole(), "d", 3)].sort()).toEqual(["a", "b", "c", "d"]);
  });
});
