import { describe, expect, it } from "vitest";
import { samplePlan } from "./fixtures";
import type { MapConcept, MapConceptEdge, OutcomeConceptLink } from "./learner-map";
import { acceptInRegion, heldConcepts, neighboursOf, regionOf, sameIdeaOf, withAliases, type LearnerMapView } from "./learner-map-read";
import type { OutcomePlan } from "./schemas";

const concept = (key: string, label = key): MapConcept => ({ id: `con_${key}`, key, label, definition: null, source: { kind: "migration", outcomeId: "out_a", nodeId: key } });
const link = (outcomeId: string, key: string, over: Partial<OutcomeConceptLink> = {}): OutcomeConceptLink => ({
  id: `lnk_${outcomeId}_${key}`,
  outcomeId,
  conceptId: `con_${key}`,
  role: "core",
  coverage: "covered",
  wording: `${key} for ${outcomeId}`,
  bloom: "understand",
  attachmentId: null,
  ...over,
});
const edge = (from: string, to: string, type: MapConceptEdge["type"]): MapConceptEdge => ({
  id: `edg_${from}_${to}`,
  fromConceptId: `con_${from}`,
  toConceptId: `con_${to}`,
  type,
  source: { kind: "migration", outcomeId: "out_a", nodeId: from },
});

const goalPlan = (goalId: string, label: string): OutcomePlan => ({
  ...samplePlan,
  map: { nodes: [{ id: goalId, label, description: label, role: "goal", bloom: "apply", coverage: "covered" }], edges: [] },
});

/** Two outcomes that share "sigmoid": A also has "neuron", B also has "matrix". */
function twoOutcomes(): LearnerMapView {
  return {
    concepts: [concept("sigmoid", "Sigmoid"), concept("neuron", "Neuron"), concept("matrix", "Matrix"), concept("elsewhere")],
    edges: [edge("neuron", "sigmoid", "part-of"), edge("matrix", "sigmoid", "prerequisite"), edge("elsewhere", "neuron", "prerequisite")],
    links: [
      link("out_a", "sigmoid", { wording: "Squashes a neuron's sum" }),
      link("out_a", "neuron"),
      link("out_b", "sigmoid", { role: "prerequisite", coverage: "partial", wording: "Needed before logistic regression" }),
      link("out_b", "matrix"),
    ],
    progress: [],
    outcomes: [
      { id: "out_a", label: "Read a forward pass" },
      { id: "out_b", label: "Fit a logistic regression" },
    ],
  };
}

const outcomeA = { id: "out_a", label: "Read a forward pass", plans: [goalPlan("forward-pass", "Read a forward pass")] };
const outcomeB = { id: "out_b", label: "Fit a logistic regression", plans: [goalPlan("logistic", "Fit a logistic regression")] };

describe("regionOf: an outcome's region of the one Learning Map", () => {
  it("is the goal plus the concepts linked to the outcome, framed by the link", () => {
    const region = regionOf(twoOutcomes(), outcomeB);
    expect(region.nodes).toEqual([
      { id: "logistic", label: "Fit a logistic regression", description: "Fit a logistic regression", role: "goal", bloom: "apply", coverage: "covered" },
      { id: "sigmoid", label: "Sigmoid", description: "Needed before logistic regression", role: "prerequisite", bloom: "understand", coverage: "partial" },
      { id: "matrix", label: "Matrix", description: "matrix for out_b", role: "core", bloom: "understand", coverage: "covered" },
    ]);
    expect(region.conceptIds).toEqual({ sigmoid: "con_sigmoid", matrix: "con_matrix" });
  });

  it("keeps only the map's edges between the region's own concepts, and ties each concept to the goal by its role", () => {
    const region = regionOf(twoOutcomes(), outcomeA);
    expect(region.edges).toEqual([
      { from: "neuron", to: "sigmoid", type: "part-of" },
      { from: "sigmoid", to: "forward-pass", type: "part-of" },
      { from: "neuron", to: "forward-pass", type: "part-of" },
    ]);
  });

  it("lays out around the goal as the outcome's plans drew it, a later plan's goal read as the first's", () => {
    const first = goalPlan("forward-pass", "Read a forward pass");
    const later: OutcomePlan = {
      ...samplePlan,
      map: {
        nodes: [{ id: "forward-pass-v2", label: "Other", description: "", role: "goal", bloom: "apply", coverage: "covered" }],
        edges: [
          { from: "sigmoid", to: "forward-pass-v2", type: "supports" },
          { from: "neuron", to: "sigmoid", type: "part-of" },
          { from: "sigmoid", to: "not-in-region", type: "next-level" },
        ],
      },
    };
    const region = regionOf(twoOutcomes(), { ...outcomeA, plans: [first, later] });
    expect(region.nodes[0]!.id).toBe("forward-pass");
    expect(region.edges).toEqual([
      { from: "neuron", to: "sigmoid", type: "part-of" },
      { from: "sigmoid", to: "forward-pass", type: "supports" },
      { from: "neuron", to: "forward-pass", type: "part-of" },
    ]);
  });

  it("marks concepts shared with other outcomes as also in them", () => {
    const view = twoOutcomes();
    expect(regionOf(view, outcomeA).alsoIn).toEqual({ sigmoid: [{ outcomeId: "out_b", label: "Fit a logistic regression" }] });
    expect(regionOf(view, outcomeB).alsoIn).toEqual({ sigmoid: [{ outcomeId: "out_a", label: "Read a forward pass" }] });
  });

  it("shows a concept held in one outcome as held in every outcome that links it", () => {
    const view: LearnerMapView = {
      ...twoOutcomes(),
      progress: [{ conceptId: "con_sigmoid", state: "demonstrated", evidenceIds: ["evd_1"], updatedAt: "2026-10-01T00:00:00.000Z", outcomeId: "out_a" }],
    };
    expect(regionOf(view, outcomeB).progress).toEqual({ sigmoid: { state: "demonstrated", evidenceIds: ["evd_1"], updatedAt: "2026-10-01T00:00:00.000Z" } });
    expect(regionOf(view, outcomeA).progress).toEqual(regionOf(view, outcomeB).progress);
  });

  it("carries a held-up round and the goal's own history", () => {
    const view: LearnerMapView = {
      ...twoOutcomes(),
      progress: [{ conceptId: "con_neuron", state: "demonstrated", evidenceIds: ["evd_2"], updatedAt: "t1", outcomeId: "out_a", heldUp: { round: 2, at: "t2" } }],
    };
    const region = regionOf(view, { ...outcomeA, goalProgress: { nodeId: "forward-pass", state: "engaged", evidenceIds: ["evd_3"], updatedAt: "t3" } });
    expect(region.progress).toEqual({
      neuron: { state: "demonstrated", evidenceIds: ["evd_2"], updatedAt: "t1", heldUp: { round: 2, at: "t2" } },
      "forward-pass": { state: "engaged", evidenceIds: ["evd_3"], updatedAt: "t3" },
    });
  });

  it("carries each concept's Nutshell by node, with the stored concept, and leaves others' out", () => {
    const view = twoOutcomes();
    const id = view.concepts[0]!.id;
    const read = { nutshell: { text: "Mine.", worthAnotherLook: true }, canBringBack: false };
    const region = regionOf({ ...view, nutshells: { [id]: read, elsewhere: read } }, { id: "out_a", label: "A", plans: [] });
    expect(region.nutshells).toEqual({ [view.concepts[0]!.key]: { ...read, conceptId: id } });
  });

  it("is empty before anything links to the outcome and no plan drew it", () => {
    expect(regionOf(twoOutcomes(), { id: "out_c", label: "New", plans: [] })).toEqual({ nodes: [], edges: [], progress: {}, alsoIn: {}, conceptIds: {}, neighbours: [], sameIdea: {}, nutshells: {} });
  });

  it("still centres on the outcome when concepts are linked but no plan named a goal", () => {
    const region = regionOf(twoOutcomes(), { id: "out_a", label: "Read a forward pass", plans: [] });
    expect(region.nodes[0]).toEqual({ id: "goal", label: "Read a forward pass", description: "Read a forward pass", role: "goal", bloom: "apply", coverage: "covered" });
  });
});

describe("heldConcepts: what the learner holds across the map", () => {
  it("lists engaged and demonstrated concepts by key, latest first, naming the outcome each was accepted in", () => {
    const view: LearnerMapView = {
      ...twoOutcomes(),
      progress: [
        { conceptId: "con_sigmoid", state: "demonstrated", evidenceIds: ["evd_1"], updatedAt: "2026-10-01", outcomeId: "out_a" },
        { conceptId: "con_matrix", state: "engaged", evidenceIds: [], updatedAt: "2026-10-02", outcomeId: null },
        { conceptId: "con_neuron", state: "in-view", evidenceIds: [], updatedAt: "2026-10-03", outcomeId: "out_a" },
      ],
    };
    expect(heldConcepts(view)).toEqual([
      { conceptId: "matrix", label: "Matrix", state: "engaged", outcomeLabel: null, reachedAt: "2026-10-02" },
      { conceptId: "sigmoid", label: "Sigmoid", state: "demonstrated", outcomeLabel: "Read a forward pass", reachedAt: "2026-10-01" },
    ]);
  });
});

describe("acceptInRegion: accepting an offer sets the current Progress State", () => {
  const at = "2026-10-27T00:00:00.000Z";

  it("writes the accepted state per concept, gathering evidence", () => {
    const view: LearnerMapView = {
      ...twoOutcomes(),
      progress: [{ conceptId: "con_sigmoid", state: "engaged", evidenceIds: ["evd_0"], updatedAt: "t0", outcomeId: "out_b" }],
    };
    const result = acceptInRegion(regionOf(view, outcomeA), { outcomeId: "out_a", evidenceId: "evd_1", at, updates: [{ nodeId: "sigmoid", to: "demonstrated" }] });
    expect(result.concepts).toEqual([{ conceptId: "con_sigmoid", state: "demonstrated", evidenceIds: ["evd_0", "evd_1"], updatedAt: at, outcomeId: "out_a" }]);
    expect(result.progress.sigmoid).toEqual({ state: "demonstrated", evidenceIds: ["evd_0", "evd_1"], updatedAt: at });
    expect(result.goal).toBeNull();
  });

  it("lowers the state on a reopen: it is the current state, not the furthest", () => {
    const view: LearnerMapView = {
      ...twoOutcomes(),
      progress: [{ conceptId: "con_sigmoid", state: "demonstrated", evidenceIds: ["evd_0"], updatedAt: "t0", outcomeId: "out_a", heldUp: { round: 1, at: "t0" } }],
    };
    const result = acceptInRegion(regionOf(view, outcomeA), { outcomeId: "out_a", evidenceId: "evd_1", at, updates: [{ nodeId: "sigmoid", to: "engaged" }] });
    expect(result.concepts).toEqual([{ conceptId: "con_sigmoid", state: "engaged", evidenceIds: ["evd_0", "evd_1"], updatedAt: at, outcomeId: "out_a" }]);
  });

  it("records a held-up round on a demonstrated concept", () => {
    const view: LearnerMapView = {
      ...twoOutcomes(),
      progress: [{ conceptId: "con_sigmoid", state: "demonstrated", evidenceIds: ["evd_0"], updatedAt: "t0", outcomeId: "out_a" }],
    };
    const result = acceptInRegion(regionOf(view, outcomeA), { outcomeId: "out_a", evidenceId: "evd_1", at, updates: [], heldUp: { nodeId: "sigmoid", round: 2 } });
    expect(result.concepts).toEqual([
      { conceptId: "con_sigmoid", state: "demonstrated", evidenceIds: ["evd_0", "evd_1"], updatedAt: "t0", outcomeId: "out_a", heldUp: { round: 2, at } },
    ]);
  });

  it("keeps the goal's progress as the outcome's own, and ignores nodes outside the region", () => {
    const result = acceptInRegion(regionOf(twoOutcomes(), outcomeA), {
      outcomeId: "out_a",
      evidenceId: "evd_1",
      at,
      updates: [
        { nodeId: "forward-pass", to: "engaged" },
        { nodeId: "matrix", to: "demonstrated" },
      ],
    });
    expect(result.concepts).toEqual([]);
    expect(result.goal).toEqual({ nodeId: "forward-pass", state: "engaged", evidenceIds: ["evd_1"], updatedAt: at });
    expect(result.progress).toEqual({ "forward-pass": { state: "engaged", evidenceIds: ["evd_1"], updatedAt: at } });
  });
});

describe("withAliases: Same Idea merges resolve on read", () => {
  /** "logistic-fn" arrived later and was judged the Same Idea as "sigmoid". */
  function twinned(): LearnerMapView {
    const view = twoOutcomes();
    return {
      ...view,
      concepts: [...view.concepts, concept("logistic-fn", "Logistic function")],
      edges: [...view.edges, edge("logistic-fn", "neuron", "part-of"), edge("matrix", "logistic-fn", "prerequisite")],
      links: [...view.links, link("out_c", "logistic-fn", { wording: "The S-curve" }), link("out_a", "logistic-fn")],
      outcomes: [...view.outcomes, { id: "out_c", label: "Read a probability curve" }],
    };
  }
  const merge = [{ aliasId: "con_logistic-fn", canonicalId: "con_sigmoid" }];
  const outcomeC = { id: "out_c", label: "Read a probability curve", plans: [goalPlan("curve", "Read a probability curve")] };

  it("reads the alias as its canonical concept: one concept, its links and edges following it", () => {
    const view = withAliases(twinned(), merge);
    expect(view.concepts.map((c) => c.key)).toEqual(["sigmoid", "neuron", "matrix", "elsewhere"]);
    const region = regionOf(view, outcomeC);
    expect(region.nodes.map((n) => [n.id, n.description])).toEqual([
      ["curve", "Read a probability curve"],
      ["sigmoid", "The S-curve"],
    ]);
    expect(region.alsoIn.sigmoid?.map((a) => a.outcomeId)).toEqual(["out_a", "out_b"]);
    // An outcome that linked both keeps one node, framed by the canonical's own link.
    expect(regionOf(view, outcomeA).nodes.map((n) => [n.id, n.description])).toEqual([
      ["forward-pass", "Read a forward pass"],
      ["sigmoid", "Squashes a neuron's sum"],
      ["neuron", "neuron for out_a"],
    ]);
    // The alias's edges follow it, without duplicating the canonical's.
    expect(view.edges.filter((e) => e.fromConceptId === "con_matrix").map((e) => e.toConceptId)).toEqual(["con_sigmoid"]);
  });

  it("still lands an acceptance addressed by the alias's old key on the canonical concept, and names where the alias's Facts now read", () => {
    const view = withAliases(twinned(), merge);
    expect(regionOf(view, outcomeC).conceptIds["logistic-fn"]).toBe("con_sigmoid");
    expect(view.aliasOf).toEqual({ "con_logistic-fn": "con_sigmoid" });
  });

  it("keeps the canonical's Progress State, never mixing in the alias's", () => {
    const at = "2026-10-01T00:00:00.000Z";
    const view = withAliases(
      {
        ...twinned(),
        progress: [
          { conceptId: "con_sigmoid", state: "engaged", evidenceIds: ["ev_1"], updatedAt: at, outcomeId: "out_a" },
          { conceptId: "con_logistic-fn", state: "engaged", evidenceIds: ["ev_2"], updatedAt: at, outcomeId: "out_c" },
        ],
      },
      merge,
    );
    expect(view.progress).toEqual([{ conceptId: "con_sigmoid", state: "engaged", evidenceIds: ["ev_1"], updatedAt: at, outcomeId: "out_a" }]);
  });

  it("follows a chain of aliases to the end, and ignores a loop", () => {
    const view = withAliases(twinned(), [
      { aliasId: "con_logistic-fn", canonicalId: "con_matrix" },
      { aliasId: "con_matrix", canonicalId: "con_sigmoid" },
      { aliasId: "con_neuron", canonicalId: "con_elsewhere" },
      { aliasId: "con_elsewhere", canonicalId: "con_neuron" },
    ]);
    expect(view.concepts.map((c) => c.key)).toEqual(["sigmoid", "neuron", "elsewhere"]);
  });

  it("is lossless: with the alias gone (undo), the map reads exactly as before the merge", () => {
    expect(withAliases(twinned(), [])).toEqual(twinned());
  });
});

describe("sameIdeaOf: Stacks and merges the learner may settle", () => {
  const at = "2026-10-01T00:00:00.000Z";
  const withTwin = (): LearnerMapView => {
    const view = twoOutcomes();
    return {
      ...view,
      concepts: [...view.concepts, concept("logistic-fn", "Logistic function")],
      links: [...view.links, link("out_b", "logistic-fn")],
      progress: [{ conceptId: "con_sigmoid", state: "engaged", evidenceIds: [], updatedAt: at, outcomeId: "out_a" }],
    };
  };

  it("shows a possible match as a Stack on both concepts, each naming the other, where it stands and where it lives", () => {
    const view = { ...withTwin(), stacks: [{ aId: "con_logistic-fn", bId: "con_sigmoid" }] };
    const offers = sameIdeaOf(view);
    expect(offers["con_sigmoid"]).toEqual([
      {
        kind: "stack",
        pair: ["con_sigmoid", "con_logistic-fn"],
        with: { conceptId: "con_logistic-fn", label: "Logistic function", state: "not-yet", outcomes: [{ outcomeId: "out_b", label: "Fit a logistic regression" }] },
      },
    ]);
    expect(offers["con_logistic-fn"]?.[0]?.with).toMatchObject({ conceptId: "con_sigmoid", label: "Sigmoid", state: "engaged" });
    // The region names it by node key.
    expect(regionOf(view, outcomeA).sameIdea.sigmoid?.[0]?.kind).toBe("stack");
  });

  it("shows a merge on the concept it reads as, with the pair to undo it", () => {
    const view = withAliases(withTwin(), [{ aliasId: "con_logistic-fn", canonicalId: "con_sigmoid", by: "learner" }]);
    expect(sameIdeaOf(view)).toEqual({
      con_sigmoid: [{ kind: "merged", pair: ["con_logistic-fn", "con_sigmoid"], by: "learner", with: { conceptId: "con_logistic-fn", label: "Logistic function" } }],
    });
  });

  it("drops a Stack whose two concepts now read as one, and one naming a concept the learner no longer has", () => {
    const merged = withAliases({ ...withTwin(), stacks: [{ aId: "con_logistic-fn", bId: "con_sigmoid" }, { aId: "con_gone", bId: "con_matrix" }] }, [
      { aliasId: "con_logistic-fn", canonicalId: "con_sigmoid" },
    ]);
    expect(Object.values(sameIdeaOf(merged)).flat().map((o) => o.kind)).toEqual(["merged"]);
  });

  it("round-trips: merging then undoing reads the map, its regions and its Stacks exactly as before", () => {
    const before = { ...withTwin(), stacks: [{ aId: "con_logistic-fn", bId: "con_sigmoid" }] };
    const merged = withAliases({ ...before, stacks: [] }, [{ aliasId: "con_logistic-fn", canonicalId: "con_sigmoid", by: "learner" }]);
    expect(merged.concepts).toHaveLength(before.concepts.length - 1);
    const undone = withAliases(before, []);
    expect(undone).toEqual(before);
    expect(regionOf(undone, outcomeB)).toEqual(regionOf(before, outcomeB));
    expect(sameIdeaOf(undone)).toEqual(sameIdeaOf(before));
  });
});

describe("neighboursOf: held ideas just past a region's edge", () => {
  const held = (key: string, outcomeId = "out_b", state: "engaged" | "demonstrated" = "engaged") => ({
    conceptId: `con_${key}`,
    state,
    evidenceIds: [],
    updatedAt: "2026-10-01",
    outcomeId,
  });

  it("is a held concept from another outcome, one link from a concept in the region", () => {
    const view = { ...twoOutcomes(), progress: [held("matrix")] };
    expect(neighboursOf(view, "out_a")).toEqual([
      { nodeId: "matrix", label: "Matrix", state: "engaged", outcome: { outcomeId: "out_b", label: "Fit a logistic regression" }, linkedTo: "sigmoid", type: "prerequisite" },
    ]);
  });

  it("leaves out ideas the learner doesn't hold yet", () => {
    const notYet = { ...held("matrix"), state: "not-yet" as const };
    expect(neighboursOf({ ...twoOutcomes(), progress: [notYet] }, "out_a")).toEqual([]);
    expect(neighboursOf(twoOutcomes(), "out_a")).toEqual([]);
  });

  it("reaches only one link out, and never shows a concept already in the region", () => {
    const view = twoOutcomes();
    view.concepts.push(concept("far", "Far"));
    view.edges.push(edge("far", "matrix", "prerequisite"));
    view.links.push(link("out_b", "far"));
    view.progress = [held("far"), held("sigmoid", "out_a")];
    expect(neighboursOf(view, "out_a")).toEqual([]);
  });

  it("keeps about six, best-connected first, taking turns across the other outcomes", () => {
    const view: LearnerMapView = {
      concepts: [concept("hub", "Hub")],
      edges: [],
      links: [link("out_a", "hub")],
      progress: [],
      outcomes: [
        { id: "out_a", label: "Here" },
        { id: "out_b", label: "Busy" },
        { id: "out_c", label: "Quiet" },
      ],
    };
    const add = (key: string, outcomeId: string, links = 1) => {
      view.concepts.push(concept(key, key));
      view.links.push(link(outcomeId, key));
      view.progress.push(held(key, outcomeId));
      for (let i = 0; i < links; i++) view.edges.push({ ...edge(key, "hub", "part-of"), id: `edg_${key}_${i}` });
    };
    for (const k of ["b1", "b2", "b3", "b4", "b5", "b6", "b7"]) add(k, "out_b");
    add("b8", "out_b", 3);
    add("c1", "out_c");
    add("c2", "out_c");

    const got = neighboursOf(view, "out_a");
    expect(got.map((n) => n.nodeId)).toEqual(["b8", "c1", "b1", "c2", "b2", "b3"]);
    expect(got.length).toBe(6);
  });

  it("is empty for a learner with one outcome", () => {
    const view: LearnerMapView = {
      concepts: [concept("neuron"), concept("sigmoid")],
      edges: [edge("neuron", "sigmoid", "part-of")],
      links: [link("out_a", "neuron")],
      progress: [held("sigmoid", "out_a")],
      outcomes: [{ id: "out_a", label: "Only one" }],
    };
    expect(neighboursOf(view, "out_a")).toEqual([]);
  });

  it("shows a neighbour in another outcome even when it was accepted here, and as more in the outcome it was accepted in", () => {
    const view = twoOutcomes();
    view.outcomes.push({ id: "out_c", label: "Third" });
    view.links.push(link("out_c", "matrix"));
    expect(neighboursOf({ ...view, progress: [held("matrix", "out_c")] }, "out_a")[0]!.outcome).toEqual({ outcomeId: "out_c", label: "Third" });
    expect(neighboursOf({ ...view, progress: [held("matrix", "out_a")] }, "out_a")[0]!.outcome).toEqual({ outcomeId: "out_b", label: "Fit a logistic regression" });
  });
});
