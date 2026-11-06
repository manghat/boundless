import { describe, expect, it } from "vitest";
import { sampleUnderstanding } from "./fixtures";
import type { MapFact } from "./learner-map";
import { acceptInRegion, type OutcomeRegion } from "./learner-map-read";
import { engagedOffer, metFactIds, watchedMarksFor } from "./watching";

const T0 = "2026-10-27T10:00:00.000Z";
const segments = sampleUnderstanding.segments;
/** Every concept the sample video names, stored under its slug. */
const conceptIdByKey = new Map(segments.flatMap((s) => s.conceptIds).map((k) => [k, `con_${k}`]));

describe("watching a segment", () => {
  it("leaves a watched mark on the concepts of each segment watched most of the way through", () => {
    // Segment 4 (614–756) watched through; a third of segment 6 (866–1023).
    const marks = watchedMarksFor({ resourceId: "res_1", segments, coverage: [[614, 756], [866, 920]], conceptIdByKey, existing: [], at: T0 });
    expect(marks.map((m) => `${m.segmentIndex} ${m.conceptId}`).sort()).toEqual(["4 con_activation-bias", "4 con_sigmoid-function"]);
    expect(marks.every((m) => m.resourceId === "res_1" && m.watchedAt === T0)).toBe(true);
  });

  it("never marks the same segment's concept twice", () => {
    const existing = [{ conceptId: "con_activation-bias", resourceId: "res_1", segmentIndex: 4, watchedAt: T0 }];
    const marks = watchedMarksFor({ resourceId: "res_1", segments, coverage: [[614, 756]], conceptIdByKey, existing, at: T0 });
    expect(marks.map((m) => m.conceptId)).toEqual(["con_sigmoid-function"]);
  });

  it("skips a concept that isn't on the learner's map yet", () => {
    const marks = watchedMarksFor({ resourceId: "res_1", segments, coverage: [[614, 756]], conceptIdByKey: new Map([["sigmoid-function", "con_s"]]), existing: [], at: T0 });
    expect(marks.map((m) => m.conceptId)).toEqual(["con_s"]);
  });
});

describe("met Facts", () => {
  const fact = (id: string, resourceId: string, segmentIndex: number): Pick<MapFact, "id" | "source"> => ({
    id,
    source: { kind: "video-understanding", resourceId, externalId: "vid", segmentIndex, factSlug: id },
  });
  const facts = [fact("fct_sigmoid", "res_1", 4), fact("fct_bias", "res_1", 4), fact("fct_layer", "res_1", 6), fact("fct_other", "res_2", 4)];

  it("counts a watched segment's Facts as met, and no others", () => {
    const marks = [{ conceptId: "con_sigmoid-function", resourceId: "res_1", segmentIndex: 4, watchedAt: T0 }];
    expect([...metFactIds(facts, marks)].sort()).toEqual(["fct_bias", "fct_sigmoid"]);
  });

  it("leaves Facts unmet when nothing was watched", () => {
    expect(metFactIds(facts, []).size).toBe(0);
  });

  it("counts a Fact taught in an Untangle as met, with nothing watched", () => {
    const taught: Pick<MapFact, "id" | "source"> = { id: "fct_t", source: { kind: "untangle-step", untangleId: "unt_1", stopKey: "softmax", factSlug: "positive" } };
    expect([...metFactIds([taught], [])]).toEqual(["fct_t"]);
  });

  it("never counts a migrated Fact as met by watching", () => {
    const migrated: Pick<MapFact, "id" | "source"> = { id: "fct_m", source: { kind: "migration", outcomeId: "out_1", nodeId: "x" } };
    const marks = [{ conceptId: "con_x", resourceId: "res_1", segmentIndex: 4, watchedAt: T0 }];
    expect(metFactIds([migrated], marks).size).toBe(0);
  });
});

describe("the engaged offer", () => {
  const T1 = "2026-10-27T11:00:00.000Z";
  const T2 = "2026-10-27T12:00:00.000Z";
  const node = (id: string, role: "goal" | "core" = "core") => ({ id, label: id.toUpperCase(), description: "", role, bloom: "understand" as const, coverage: "covered" as const });
  const region = (progress: OutcomeRegion["progress"] = {}): OutcomeRegion => ({
    nodes: [node("goal", "goal"), node("sigmoid"), node("bias"), node("neuron")],
    edges: [],
    progress,
    alsoIn: {},
    nutshells: {},
    conceptIds: { sigmoid: "con_sigmoid", bias: "con_bias", neuron: "con_neuron" },
    neighbours: [],
    sameIdea: {},
  });
  const mark = (conceptId: string, watchedAt = T1) => ({ conceptId, resourceId: "res_1", segmentIndex: 4, watchedAt });

  it("offers engaged on the region's concepts the learner watched", () => {
    const offer = engagedOffer({ region: region(), marks: [mark("con_sigmoid"), mark("con_bias"), mark("con_elsewhere")], declined: [] });
    expect(offer).toEqual([
      { nodeId: "sigmoid", label: "SIGMOID" },
      { nodeId: "bias", label: "BIAS" },
    ]);
  });

  it("never offers a concept the learner already holds at engaged or beyond", () => {
    const at = { evidenceIds: [], updatedAt: T0 };
    const held = region({ sigmoid: { state: "engaged", ...at }, bias: { state: "demonstrated", ...at }, neuron: { state: "in-view", ...at } });
    const offer = engagedOffer({ region: held, marks: [mark("con_sigmoid"), mark("con_bias"), mark("con_neuron")], declined: [] });
    expect(offer.map((o) => o.nodeId)).toEqual(["neuron"]);
  });

  it("stays quiet after the learner says not yet, until they watch the concept again", () => {
    const declined = [
      { conceptKey: "sigmoid", at: T1 },
      { conceptKey: "bias", at: T1 },
    ];
    expect(engagedOffer({ region: region(), marks: [mark("con_sigmoid", T0), mark("con_bias", T0)], declined })).toEqual([]);
    expect(engagedOffer({ region: region(), marks: [mark("con_sigmoid", T0), mark("con_bias", T2)], declined }).map((o) => o.nodeId)).toEqual(["bias"]);
  });

  it("moves the state only when the learner accepts it, without needing evidence", () => {
    const r = region();
    const write = acceptInRegion(r, { outcomeId: "out_1", at: T2, updates: [{ nodeId: "sigmoid", to: "engaged" }] });
    expect(write.concepts).toEqual([{ conceptId: "con_sigmoid", state: "engaged", evidenceIds: [], updatedAt: T2, outcomeId: "out_1" }]);
    expect(r.progress).toEqual({});
  });
});
