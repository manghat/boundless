import { describe, expect, it } from "vitest";
import { samplePlan, sampleUnderstanding, sampleUnderstandingWithFacts, sampleVideoId } from "./fixtures";
import type { RouteStop } from "./schemas";
import {
  emptyLearnerMap,
  writeLearnerMap,
  factGrounding,
  writeSameIdeaVerdicts,
  type IdentityState,
  type LearnerMapSnapshot,
  type LearnerMapWrite,
  type MapSource,
  type SameIdeaGrain,
} from "./learner-map";

/** Ids unique across every write in the file, as stored ids are. */
let n = 0;
const counter = () => (prefix: string) => `${prefix}_${++n}`;

const video: MapSource = { kind: "video-understanding", resourceId: "res_1", externalId: sampleVideoId, understanding: sampleUnderstanding };

describe("writeLearnerMap: video understanding", () => {
  it("adds a Concept for each new idea, defined in the video's neutral words, with a ConceptAdded entry", () => {
    const write = writeLearnerMap(emptyLearnerMap(), video, counter());
    expect(write.concepts.map((c) => c.key)).toEqual(sampleUnderstanding.concepts.map((c) => c.id));
    expect(write.concepts.find((c) => c.key === "sigmoid-function")).toMatchObject({
      label: "Sigmoid activation function",
      definition: "An S-shaped function that compresses real numbers smoothly into the interval between 0 and 1.",
      source: { kind: "video-understanding", resourceId: "res_1", externalId: sampleVideoId, conceptSlug: "sigmoid-function" },
    });
    expect(write.log.filter((e) => e.type === "ConceptAdded")).toHaveLength(sampleUnderstanding.concepts.length);
  });

  it("writes nothing the second time the same understanding arrives", () => {
    const first = writeLearnerMap(emptyLearnerMap(), video, counter());
    const again = writeLearnerMap(applied(emptyLearnerMap(), first), video, counter());
    expect(again).toEqual({ concepts: [], edges: [], facts: [], chains: [], links: [], log: [] });
  });

  it("keeps only prerequisite and part-of edges, dropping supports and adjacent-to", () => {
    const write = writeLearnerMap(emptyLearnerMap(), video, counter());
    const key = (id: string) => write.concepts.find((c) => c.id === id)!.key;
    const edges = write.edges.map((e) => `${key(e.fromConceptId)} ${e.type} ${key(e.toConceptId)}`).sort();
    expect(edges).toEqual([
      "activation-bias part-of matrix-vector-forward-pass",
      "artificial-neuron part-of network-architecture",
      "matrix-multiplication prerequisite matrix-vector-forward-pass",
      "sigmoid-function part-of matrix-vector-forward-pass",
      "weights-and-weighted-sums part-of matrix-vector-forward-pass",
      "weights-and-weighted-sums prerequisite sigmoid-function",
    ]);
  });

  it("never links two concepts that were already on the map", () => {
    const before = writeLearnerMap(
      emptyLearnerMap(),
      { ...video, understanding: { ...sampleUnderstanding, relations: [] } },
      counter(),
    );
    const write = writeLearnerMap(applied(emptyLearnerMap(), before), { ...video, resourceId: "res_2" }, counter());
    expect(write.edges).toEqual([]);
  });

  it("links a new concept to one already on the map", () => {
    const onlyMatrix = { ...sampleUnderstanding, concepts: sampleUnderstanding.concepts.filter((c) => c.id === "matrix-multiplication"), relations: [] };
    const before = writeLearnerMap(emptyLearnerMap(), { ...video, understanding: onlyMatrix }, counter());
    const map = applied(emptyLearnerMap(), before);
    const write = writeLearnerMap(map, video, counter());
    const matrix = map.concepts[0]!;
    expect(write.edges).toContainEqual(expect.objectContaining({ fromConceptId: matrix.id, type: "prerequisite" }));
    expect(write.log).toContainEqual(expect.objectContaining({ type: "ConceptEdgeAdded", fromConceptId: matrix.id }));
  });
});

describe("writeLearnerMap: video Facts and reasoning chains", () => {
  const withFacts: MapSource = { ...video, understanding: sampleUnderstandingWithFacts };

  it("adds each segment's Facts under their concept, keyed to the video so every learner on it shares the ids, with a FactAdded entry", () => {
    const write = writeLearnerMap(emptyLearnerMap(), withFacts, counter());
    const sigmoid = write.concepts.find((c) => c.key === "sigmoid-function")!;
    expect(write.facts).toHaveLength(8);
    expect(write.facts.find((f) => f.statement.startsWith("The sigmoid function maps"))).toMatchObject({
      key: `${sampleVideoId}/sigmoid-squashes-into-zero-one`,
      conceptId: sigmoid.id,
      source: { kind: "video-understanding", resourceId: "res_1", externalId: sampleVideoId, segmentIndex: 4, factSlug: "sigmoid-squashes-into-zero-one" },
    });
    expect(write.log.filter((e) => e.type === "FactAdded")).toHaveLength(8);
  });

  it("joins Facts by reasoning chains, premises ⇒ conclusion, with a ChainAdded entry", () => {
    const write = writeLearnerMap(emptyLearnerMap(), withFacts, counter());
    const slug = (id: string) => write.facts.find((f) => f.id === id)!.key.split("/")[1];
    const chains = write.chains.map((c) => `${c.premiseFactIds.map(slug).join(" + ")} ⇒ ${slug(c.conclusionFactId)}`);
    expect(chains).toEqual([
      "weighted-sum-can-be-any-number + sigmoid-squashes-into-zero-one ⇒ activation-is-sigmoid-of-sum-plus-bias",
      "activation-is-sigmoid-of-sum-plus-bias ⇒ layer-transition-is-sigma-wa-plus-b",
    ]);
    expect(write.log.filter((e) => e.type === "ChainAdded")).toHaveLength(2);
  });

  it("adds the Facts of a video already on the map when its understanding gains them, without re-adding its concepts", () => {
    const before = applied(emptyLearnerMap(), writeLearnerMap(emptyLearnerMap(), video, counter()));
    const write = writeLearnerMap(before, withFacts, counter());
    expect(write.concepts).toEqual([]);
    expect(write.edges).toEqual([]);
    expect(write.facts).toHaveLength(8);
    expect(write.chains).toHaveLength(2);
    const conceptIds = new Set(before.concepts.map((c) => c.id));
    expect(write.facts.every((f) => conceptIds.has(f.conceptId))).toBe(true);
  });

  it("writes nothing the second time, nor when the learner imports the same video again", () => {
    const first = applied(emptyLearnerMap(), writeLearnerMap(emptyLearnerMap(), withFacts, counter()));
    expect(writeLearnerMap(first, withFacts, counter())).toEqual({ concepts: [], edges: [], facts: [], chains: [], links: [], log: [] });
    expect(writeLearnerMap(first, { ...withFacts, resourceId: "res_2" }, counter()).facts).toEqual([]);
  });

  it("drops a Fact whose concept isn't in the understanding, and any chain that leans on a Fact it doesn't have", () => {
    const segments = sampleUnderstandingWithFacts.segments.map((s, i) =>
      i === 4 ? { ...s, facts: s.facts!.map((f) => (f.id === "sigmoid-squashes-into-zero-one" ? { ...f, conceptId: "not-a-concept" } : f)) } : s,
    );
    const write = writeLearnerMap(emptyLearnerMap(), { ...withFacts, understanding: { ...sampleUnderstandingWithFacts, segments } }, counter());
    expect(write.facts.map((f) => f.key)).not.toContain(`${sampleVideoId}/sigmoid-squashes-into-zero-one`);
    expect(write.chains).toHaveLength(1);
  });
});

const planner: MapSource ={ kind: "planner-link", outcomeId: "out_1", attachmentId: "att_1", plan: samplePlan };

describe("writeLearnerMap: planner link", () => {
  const afterVideo = () => applied(emptyLearnerMap(), writeLearnerMap(emptyLearnerMap(), video, counter()));

  it("links the outcome to each concept on its plan, keeping role, coverage and wording on the link, never a goal", () => {
    const map = afterVideo();
    const write = writeLearnerMap(map, planner, counter());
    const neuron = map.concepts.find((c) => c.key === "artificial-neuron")!;
    expect(write.links).toHaveLength(samplePlan.map.nodes.length - 1);
    expect(write.links.find((l) => l.conceptId === neuron.id)).toMatchObject({
      outcomeId: "out_1",
      attachmentId: "att_1",
      role: "core",
      coverage: "covered",
      wording: samplePlan.map.nodes.find((n) => n.id === "artificial-neuron")!.description,
    });
    expect(write.links.map((l) => l.role)).not.toContain("goal");
    expect(write.log).toContainEqual(expect.objectContaining({ type: "ConceptLinked", outcomeId: "out_1", conceptId: neuron.id, role: "core" }));
  });

  it("writes only outcome links: no concept edges, even between concepts it adds", () => {
    expect(writeLearnerMap(afterVideo(), planner, counter()).edges).toEqual([]);
    expect(writeLearnerMap(emptyLearnerMap(), planner, counter()).edges).toEqual([]);
  });

  it("adds a concept the map doesn't have yet with no neutral definition, since the plan only words it for this outcome", () => {
    const write = writeLearnerMap(afterVideo(), planner, counter());
    expect(write.concepts.map((c) => c.key).sort()).toEqual(["activation-function", "gradient-descent-training", "output-interpretation", "pixel-activation-input"]);
    expect(write.concepts.find((c) => c.key === "gradient-descent-training")).toMatchObject({
      definition: null,
      source: { kind: "planner-link", outcomeId: "out_1", attachmentId: "att_1", nodeId: "gradient-descent-training" },
    });
    const linked = new Set(write.links.map((l) => l.conceptId));
    expect(write.concepts.every((c) => linked.has(c.id))).toBe(true);
  });

  it("re-planning with another video keeps the link's role and wording and only improves its coverage", () => {
    const map = afterVideo();
    const first = applied(map, writeLearnerMap(map, planner, counter()));
    const gd = first.concepts.find((c) => c.key === "gradient-descent-training")!;
    const neuron = first.concepts.find((c) => c.key === "artificial-neuron")!;
    const replan = {
      ...samplePlan,
      map: {
        nodes: samplePlan.map.nodes.map((n) =>
          n.id === "gradient-descent-training"
            ? { ...n, role: "core" as const, description: "Other words", coverage: "partial" as const }
            : n.id === "artificial-neuron"
              ? { ...n, coverage: "not-covered" as const }
              : n,
        ),
        edges: [],
      },
    };
    const write = writeLearnerMap(first, { ...planner, attachmentId: "att_2", plan: replan }, counter());
    expect(write.links).toEqual([expect.objectContaining({ conceptId: gd.id, role: "next-level", coverage: "partial", wording: first.links.find((l) => l.conceptId === gd.id)!.wording })]);
    expect(write.links.find((l) => l.conceptId === neuron.id)).toBeUndefined();
    expect(write.concepts).toEqual([]);
  });
});

/** The snapshot after a write is stored: links upsert by (outcome, concept). */
describe("writeLearnerMap: an Untangle", () => {
  const stop = (key: string, role: "prerequisite" | "core" = "core") => ({
    key,
    label: key.replace(/-/g, " "),
    definition: `${key} defined neutrally.`,
    why: `Why ${key} is on the route.`,
    role,
    facts: [{ slug: `${key}-fact`, statement: `A fact about ${key}.`, premises: [], hunch: "Guess?" }],
  });
  const route = (stops: ReturnType<typeof stop>[]): MapSource => ({ kind: "untangle-route", outcomeId: "out_g", untangleId: "unt_1", stops });

  it("joins a confirmed Route's stops to the outcome's region, adding only concepts new to the map", () => {
    const before = applied(emptyLearnerMap(), writeLearnerMap(emptyLearnerMap(), video, counter()));
    const write = writeLearnerMap(before, route([stop("sigmoid-function", "prerequisite"), stop("softmax")]), counter());
    expect(write.concepts.map((c) => c.key)).toEqual(["softmax"]);
    expect(write.concepts[0]).toMatchObject({ definition: "softmax defined neutrally.", source: { kind: "untangle-route", outcomeId: "out_g", untangleId: "unt_1", conceptSlug: "softmax" } });
    const keyOf = (id: string) => [...before.concepts, ...write.concepts].find((c) => c.id === id)!.key;
    expect(write.links.map((l) => [keyOf(l.conceptId), l.role, l.wording, l.attachmentId])).toEqual([
      ["sigmoid-function", "prerequisite", "Why sigmoid-function is on the route.", null],
      ["softmax", "core", "Why softmax is on the route.", null],
    ]);
    expect(write.log.filter((e) => e.type === "ConceptLinked")).toHaveLength(2);
    expect(write.edges).toEqual([]);
  });

  it("tags a detour's foundation stop, and the Facts kept under it, as a detour", () => {
    const joined = writeLearnerMap(emptyLearnerMap(), { kind: "untangle-route", outcomeId: "out_g", untangleId: "unt_1", stops: [stop("ratios", "prerequisite")], detour: true }, counter());
    expect(joined.concepts[0]!.source).toEqual({ kind: "untangle-route", outcomeId: "out_g", untangleId: "unt_1", conceptSlug: "ratios", detour: true });
    expect(joined.links[0]).toMatchObject({ role: "prerequisite" });
    const kept = writeLearnerMap(applied(emptyLearnerMap(), joined), { kind: "untangle-step", untangleId: "unt_1", stopKey: "ratios", fact: stop("ratios").facts[0]!, detour: true }, counter());
    expect(kept.facts[0]!.source).toEqual({ kind: "untangle-step", untangleId: "unt_1", stopKey: "ratios", factSlug: "ratios-fact", detour: true });
  });

  it("links a detour's foundation stop beneath the stop it stepped down from", () => {
    const first = writeLearnerMap(emptyLearnerMap(), route([stop("softmax")]), counter());
    const before = applied(emptyLearnerMap(), first);
    const joined = writeLearnerMap(before, { kind: "untangle-route", outcomeId: "out_g", untangleId: "unt_1", stops: [stop("ratios", "prerequisite")], detour: true, under: "softmax" }, counter());
    const keyOf = (id: string) => [...before.concepts, ...joined.concepts].find((c) => c.id === id)!.key;
    expect(joined.edges.map((e) => [keyOf(e.fromConceptId), e.type, keyOf(e.toConceptId)])).toEqual([["ratios", "prerequisite", "softmax"]]);
    expect(joined.log.filter((e) => e.type === "ConceptEdgeAdded")).toHaveLength(1);
    const again = writeLearnerMap(applied(before, joined), { kind: "untangle-route", outcomeId: "out_g", untangleId: "unt_1", stops: [stop("ratios", "prerequisite")], detour: true, under: "softmax" }, counter());
    expect(again.edges).toEqual([]);
  });

  it("never links a detour's stop beneath one it already sits above: no two-concept cycle", () => {
    const first = writeLearnerMap(emptyLearnerMap(), route([stop("softmax"), stop("ratios")]), counter());
    const before = applied(emptyLearnerMap(), first);
    const id = (key: string) => before.concepts.find((c) => c.key === key)!.id;
    const joined = { ...before, edges: [{ id: "edg_x", fromConceptId: id("softmax"), toConceptId: id("ratios"), type: "prerequisite" as const, source: before.concepts[0]!.source }] };
    const out = writeLearnerMap(joined, { kind: "untangle-route", outcomeId: "out_g", untangleId: "unt_1", stops: [stop("ratios", "prerequisite")], detour: true, under: "softmax" }, counter());
    expect(out.edges).toEqual([]);
  });

  it("leaves a link the outcome already has as it was", () => {
    const first = writeLearnerMap(emptyLearnerMap(), route([stop("softmax")]), counter());
    const again = writeLearnerMap(applied(emptyLearnerMap(), first), route([stop("softmax", "prerequisite")]), counter());
    expect(again.links).toEqual([]);
  });

  const step = (slug: string, premises: string[] = []): MapSource => ({
    kind: "untangle-step",
    untangleId: "unt_1",
    stopKey: "softmax",
    fact: { slug, statement: `Statement ${slug}.`, premises, hunch: "Guess?" },
  });

  it("keeps the Fact taught under its stop's concept, chained to the earlier Facts it rests on", () => {
    let map = applied(emptyLearnerMap(), writeLearnerMap(emptyLearnerMap(), route([stop("softmax")]), counter()));
    const first = writeLearnerMap(map, step("positive"), counter());
    expect(first.facts).toEqual([
      expect.objectContaining({ key: "untangle/unt_1/positive", conceptId: map.concepts[0]!.id, statement: "Statement positive.", source: { kind: "untangle-step", untangleId: "unt_1", stopKey: "softmax", factSlug: "positive" } }),
    ]);
    expect(first.chains).toEqual([]);
    map = applied(map, first);
    const second = writeLearnerMap(map, step("sums-to-one", ["positive", "never-kept"]), counter());
    expect(second.chains).toEqual([expect.objectContaining({ premiseFactIds: [first.facts[0]!.id], conclusionFactId: second.facts[0]!.id })]);
    expect(second.log.map((e) => e.type)).toEqual(["FactAdded", "ChainAdded"]);
  });

  it("carries the Grounding its Route Fact had, for Field Notes, and one with none reads as none", () => {
    const page = { url: "https://example.org/a", title: "A" };
    const map = applied(emptyLearnerMap(), writeLearnerMap(emptyLearnerMap(), route([stop("softmax")]), counter()));
    const fact = { slug: "positive", statement: "Statement positive.", premises: [], hunch: "Guess?" };
    const taught = (more: object) => writeLearnerMap(map, { kind: "untangle-step", untangleId: "unt_1", stopKey: "softmax", fact: { ...fact, ...more } }, counter()).facts[0]!;
    expect(factGrounding(taught({ grounding: page }))).toEqual(page);
    expect(factGrounding(taught({ grounding: null }))).toBeNull();
    expect(taught({}).source).not.toHaveProperty("grounding");
    expect(factGrounding(taught({}))).toBeNull();
    expect(factGrounding({ source: { kind: "video-understanding", resourceId: "r", externalId: "e", segmentIndex: 0, factSlug: "f" } })).toBeNull();
  });

  it("keeps nothing for a stop that never joined the map, or a Fact already kept", () => {
    expect(writeLearnerMap(emptyLearnerMap(), step("positive"), counter()).facts).toEqual([]);
    let map = applied(emptyLearnerMap(), writeLearnerMap(emptyLearnerMap(), route([stop("softmax")]), counter()));
    map = applied(map, writeLearnerMap(map, step("positive"), counter()));
    expect(writeLearnerMap(map, step("positive"), counter())).toEqual({ concepts: [], edges: [], facts: [], chains: [], links: [], log: [] });
  });

  it("Straight to practice: the planned Route joins the region with every Fact, chained, scoped to the session", () => {
    const planned: RouteStop = { ...stop("softmax"), facts: [...stop("softmax").facts, { slug: "sums-to-one", statement: "They sum to one.", premises: ["softmax-fact"], hunch: "Guess?" }] };
    const source: MapSource = { kind: "straight-to-practice", outcomeId: "out_g", practiceId: "prc_1", stops: [stop("sigmoid", "prerequisite"), planned] };
    const write = writeLearnerMap(emptyLearnerMap(), source, counter());
    expect(write.concepts.map((c) => [c.key, c.source])).toEqual([
      ["sigmoid", { kind: "straight-to-practice", outcomeId: "out_g", practiceId: "prc_1", conceptSlug: "sigmoid" }],
      ["softmax", { kind: "straight-to-practice", outcomeId: "out_g", practiceId: "prc_1", conceptSlug: "softmax" }],
    ]);
    expect(write.links.map((l) => l.outcomeId)).toEqual(["out_g", "out_g"]);
    expect(write.facts.map((f) => [f.key, f.source])).toEqual([
      ["practice/prc_1/sigmoid-fact", { kind: "straight-to-practice", practiceId: "prc_1", stopKey: "sigmoid", factSlug: "sigmoid-fact" }],
      ["practice/prc_1/softmax-fact", { kind: "straight-to-practice", practiceId: "prc_1", stopKey: "softmax", factSlug: "softmax-fact" }],
      ["practice/prc_1/sums-to-one", { kind: "straight-to-practice", practiceId: "prc_1", stopKey: "softmax", factSlug: "sums-to-one" }],
    ]);
    expect(write.chains).toEqual([expect.objectContaining({ premiseFactIds: [write.facts[1]!.id], conclusionFactId: write.facts[2]!.id })]);
  });
});

function applied(snapshot: LearnerMapSnapshot, write: Omit<LearnerMapWrite, "log">): LearnerMapSnapshot {
  const links = new Map(snapshot.links.map((l) => [`${l.outcomeId} ${l.conceptId}`, l]));
  for (const l of write.links) links.set(`${l.outcomeId} ${l.conceptId}`, l);
  return {
    concepts: [...snapshot.concepts, ...write.concepts],
    edges: [...snapshot.edges, ...write.edges],
    facts: [...snapshot.facts, ...write.facts],
    chains: [...snapshot.chains, ...write.chains],
    links: [...links.values()],
  };
}

describe("writeSameIdeaVerdicts: the identity verdict source", () => {
  const at = "2026-10-28T10:00:00.000Z";
  const none = (): IdentityState => ({ states: {}, aliases: [], judgements: [] });
  const model = (aId: string, bId: string, verdict: "same" | "different" | "unsure", grain: SameIdeaGrain = "same") => ({ aId, bId, verdict, by: "model" as const, grain });
  const learner = (aId: string, bId: string, verdict: "same" | "different" | "unsure") => ({ aId, bId, verdict, by: "learner" as const });

  it("merges a model's Same Idea as an alias from the newcomer to the concept it matched, logged with the verdict", () => {
    const write = writeSameIdeaVerdicts(none(), [model("con_new", "con_old", "same")], at);
    expect(write.addAliases).toEqual([{ aliasId: "con_new", canonicalId: "con_old" }]);
    expect(write.judgements).toEqual([{ aId: "con_new", bId: "con_old", verdict: "same", by: "model", at }]);
    expect(write.log.map((e) => e.type)).toEqual(["SameIdeaJudged", "SameIdeaMerged"]);
  });

  it("never merges a narrower or broader idea: it is logged as different and linked part-of, narrower to broader", () => {
    const write = writeSameIdeaVerdicts(none(), [model("con_sgd", "con_gd", "same", "a-narrower"), model("con_nn", "con_neuron", "different", "b-narrower")], at);
    expect(write.addAliases).toEqual([]);
    expect(write.judgements.map((j) => j.verdict)).toEqual(["different", "different"]);
    expect(write.addPartOf).toEqual([
      { narrowerId: "con_sgd", broaderId: "con_gd" },
      { narrowerId: "con_neuron", broaderId: "con_nn" },
    ]);
  });

  it("links nothing part-of when the model is unsure, or the ideas are the same grain", () => {
    const write = writeSameIdeaVerdicts(none(), [model("con_a", "con_b", "unsure", "a-narrower"), model("con_c", "con_d", "different")], at);
    expect(write.addPartOf).toEqual([]);
  });

  it("logs different and unsure verdicts without merging anything", () => {
    const write = writeSameIdeaVerdicts(none(), [model("con_a", "con_b", "different"), model("con_a", "con_c", "unsure")], at);
    expect(write.addAliases).toEqual([]);
    expect(write.judgements.map((j) => j.verdict)).toEqual(["different", "unsure"]);
  });

  it("never merges concepts with differing Progress States on the model's word, nor a held concept with one not yet held", () => {
    const states = { con_a: "engaged", con_b: "demonstrated", con_c: "engaged" } as const;
    const write = writeSameIdeaVerdicts({ ...none(), states }, [model("con_a", "con_b", "same"), model("con_d", "con_c", "same")], at);
    expect(write.addAliases).toEqual([]);
    expect(write.judgements.map((j) => j.verdict)).toEqual(["same", "same"]);
    expect(writeSameIdeaVerdicts({ ...none(), states }, [model("con_a", "con_c", "same")], at).addAliases).toHaveLength(1);
  });

  it("merges differing Progress States when the learner says Same Idea", () => {
    const write = writeSameIdeaVerdicts({ ...none(), states: { con_a: "engaged" } }, [learner("con_b", "con_a", "same")], at);
    expect(write.addAliases).toEqual([{ aliasId: "con_b", canonicalId: "con_a" }]);
  });

  it("lets the learner's verdict override the model's: a model verdict on a pair the learner judged is dropped", () => {
    const state: IdentityState = { ...none(), judgements: [{ aId: "con_b", bId: "con_a", verdict: "different", by: "learner", at }] };
    expect(writeSameIdeaVerdicts(state, [model("con_a", "con_b", "same")], at)).toEqual({ addAliases: [], removeAliases: [], addPartOf: [], judgements: [], log: [] });
  });

  it("undoes a merge when the learner says not the same: the alias goes, the verdict stays in the log", () => {
    const state: IdentityState = { ...none(), aliases: [{ aliasId: "con_new", canonicalId: "con_old" }] };
    const write = writeSameIdeaVerdicts(state, [learner("con_old", "con_new", "different")], at);
    expect(write.removeAliases).toEqual(["con_new"]);
    expect(write.judgements).toEqual([{ aId: "con_old", bId: "con_new", verdict: "different", by: "learner", at }]);
    expect(write.log.map((e) => e.type)).toEqual(["SameIdeaJudged", "SameIdeaUndone"]);
  });

  it("merges a newcomer only once, and never into a concept that already reads as it", () => {
    const state: IdentityState = { ...none(), aliases: [{ aliasId: "con_old", canonicalId: "con_new" }] };
    const write = writeSameIdeaVerdicts(state, [model("con_x", "con_y", "same"), model("con_x", "con_z", "same"), model("con_new", "con_old", "same")], at);
    expect(write.addAliases).toEqual([{ aliasId: "con_x", canonicalId: "con_y" }]);
  });

  it("keeps the further Progress State when the learner merges two concepts at different points", () => {
    const write = writeSameIdeaVerdicts({ ...none(), states: { con_b: "demonstrated", con_a: "in-view" } }, [learner("con_b", "con_a", "same")], at);
    expect(write.addAliases).toEqual([{ aliasId: "con_a", canonicalId: "con_b" }]);
  });

  it("takes a learner's merge back to a Stack when they undo it: the alias goes and the pair is open again", () => {
    const state: IdentityState = { ...none(), aliases: [{ aliasId: "con_b", canonicalId: "con_a" }], judgements: [{ aId: "con_b", bId: "con_a", verdict: "same", by: "learner", at }] };
    const write = writeSameIdeaVerdicts(state, [learner("con_b", "con_a", "unsure")], at);
    expect(write.removeAliases).toEqual(["con_b"]);
    expect(write.judgements).toEqual([{ aId: "con_b", bId: "con_a", verdict: "unsure", by: "learner", at }]);
    expect(write.log.map((e) => e.type)).toEqual(["SameIdeaJudged", "SameIdeaUndone"]);
  });

  it("lets a later model verdict change nothing on a pair the learner sent back to a Stack", () => {
    const state: IdentityState = { ...none(), judgements: [{ aId: "con_b", bId: "con_a", verdict: "unsure", by: "learner", at }] };
    expect(writeSameIdeaVerdicts(state, [model("con_b", "con_a", "same")], at).addAliases).toEqual([]);
  });

  it("never writes Progress State", () => {
    const write = writeSameIdeaVerdicts({ ...none(), states: { con_a: "engaged", con_b: "engaged" } }, [model("con_a", "con_b", "same")], at);
    expect(Object.keys(write).sort()).toEqual(["addAliases", "addPartOf", "judgements", "log", "removeAliases"]);
  });
});
