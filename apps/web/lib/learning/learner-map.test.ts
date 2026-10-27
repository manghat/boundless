import { describe, expect, it } from "vitest";
import { samplePlan, sampleUnderstanding, sampleVideoId } from "./fixtures";
import { emptyLearnerMap, writeLearnerMap, type LearnerMapSnapshot, type MapSource } from "./learner-map";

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
    expect(again).toEqual({ concepts: [], edges: [], links: [], log: [] });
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

const planner: MapSource = { kind: "planner-link", outcomeId: "out_1", attachmentId: "att_1", plan: samplePlan };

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
function applied(snapshot: LearnerMapSnapshot, write: { concepts: LearnerMapSnapshot["concepts"]; edges: LearnerMapSnapshot["edges"]; links: LearnerMapSnapshot["links"] }): LearnerMapSnapshot {
  const links = new Map(snapshot.links.map((l) => [`${l.outcomeId} ${l.conceptId}`, l]));
  for (const l of write.links) links.set(`${l.outcomeId} ${l.conceptId}`, l);
  return { concepts: [...snapshot.concepts, ...write.concepts], edges: [...snapshot.edges, ...write.edges], links: [...links.values()] };
}
