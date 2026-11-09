import { describe, expect, it } from "vitest";
import { SAME_IDEA_PAIRS } from "./fixtures/same-idea-pairs";
import similarities from "./fixtures/same-idea-similarities.json";
import {
  SAME_IDEA_FLOOR,
  SAME_IDEA_MARGIN,
  SAME_IDEA_RECALL,
  chooseSameIdeaFloor,
  cosine,
  nearestHeld,
  plannerHeldConcepts,
  sameIdeaCandidates,
  stackPairs,
  notSamePairs,
  type IdentityConcept,
} from "./same-idea";
import type { SameIdeaJudgement } from "./learner-map";

const at = "2026-10-28T10:00:00.000Z";
const idea = (id: string, embedding: number[] | null, over: Partial<IdentityConcept> = {}): IdentityConcept => ({
  id,
  label: id,
  definition: null,
  embedding: embedding && { model: "m", vector: embedding },
  checked: true,
  createdAt: `2026-10-${String(10 + Number(id.replace(/\D/g, "") || 0)).padStart(2, "0")}T00:00:00.000Z`,
  ...over,
});
const fresh = (id: string, embedding: number[] | null) => idea(id, embedding, { checked: false });

describe("cosine: similarity only within one embedding model", () => {
  it("scores two embeddings from the same model", () => {
    expect(cosine({ model: "m1", vector: [1, 0] }, { model: "m1", vector: [1, 1] })).toBeCloseTo(Math.SQRT1_2, 10);
    expect(cosine({ model: "m1", vector: [1, 0] }, { model: "m1", vector: [0, 1] })).toBe(0);
  });

  it("refuses embeddings from different models, even of the same length", () => {
    expect(() => cosine({ model: "m1", vector: [1, 0] }, { model: "m2", vector: [1, 0] })).toThrow(/m1.*m2/);
  });

  it("refuses embeddings of different lengths instead of comparing the shorter prefix", () => {
    expect(() => cosine({ model: "m1", vector: [1, 0, 0] }, { model: "m1", vector: [1, 0] })).toThrow(/length/);
  });
});

describe("sameIdeaCandidates: each provisional idea's nearest matches", () => {
  it("pairs each provisional idea with its nearest ideas above the floor, nearest first, newcomer as a", () => {
    const concepts = [idea("c1", [1, 0]), idea("c2", [0.9, 0.1]), idea("c3", [0, 1]), fresh("c4", [1, 0.05])];
    const pairs = sameIdeaCandidates({ concepts, aliases: [], judgements: [] }, { floor: 0.5, k: 4 });
    expect(pairs.map((p) => [p.a.id, p.b.id])).toEqual([
      ["c4", "c1"],
      ["c4", "c2"],
    ]);
  });

  it("keeps only the top k matches", () => {
    const concepts = [idea("c1", [1, 0]), idea("c2", [1, 0.1]), idea("c3", [1, 0.2]), fresh("c4", [1, 0])];
    expect(sameIdeaCandidates({ concepts, aliases: [], judgements: [] }, { floor: 0, k: 2 }).map((p) => p.b.id)).toEqual(["c1", "c2"]);
  });

  it("never asks about a pair already judged, an idea merged away, or an idea without an embedding", () => {
    const concepts = [idea("c1", [1, 0]), idea("c2", [1, 0]), idea("c3", null), idea("c5", [1, 0]), fresh("c4", [1, 0])];
    const judgements: SameIdeaJudgement[] = [{ aId: "c1", bId: "c4", verdict: "different", by: "model", at }];
    const pairs = sameIdeaCandidates({ concepts, aliases: [{ aliasId: "c2", canonicalId: "c5" }], judgements }, { floor: 0, k: 4 });
    expect(pairs.map((p) => p.b.id)).toEqual(["c5"]);
  });

  it("asks once about two provisional ideas that match each other, the later one as the newcomer", () => {
    const concepts = [fresh("c1", [1, 0]), fresh("c2", [1, 0])];
    expect(sameIdeaCandidates({ concepts, aliases: [], judgements: [] }, { floor: 0, k: 4 }).map((p) => [p.a.id, p.b.id])).toEqual([["c2", "c1"]]);
  });

  it("asks nothing about an idea already checked", () => {
    const concepts = [idea("c1", [1, 0]), idea("c2", [1, 0])];
    expect(sameIdeaCandidates({ concepts, aliases: [], judgements: [] }, { floor: 0, k: 4 })).toEqual([]);
  });
});

describe("stackPairs: possible matches the learner may settle", () => {
  it("is every pair the model said same or unsure that isn't merged and the learner hasn't judged", () => {
    const judgements: SameIdeaJudgement[] = [
      { aId: "c1", bId: "c2", verdict: "same", by: "model", at },
      { aId: "c3", bId: "c4", verdict: "unsure", by: "model", at },
      { aId: "c5", bId: "c6", verdict: "different", by: "model", at },
      { aId: "c7", bId: "c8", verdict: "same", by: "model", at },
      { aId: "c8", bId: "c7", verdict: "different", by: "learner", at },
      { aId: "c9", bId: "c10", verdict: "same", by: "model", at },
    ];
    const pairs = stackPairs({ judgements, aliases: [{ aliasId: "c9", canonicalId: "c10" }] });
    expect(pairs).toEqual([
      { aId: "c1", bId: "c2", verdict: "same" },
      { aId: "c3", bId: "c4", verdict: "unsure" },
    ]);
  });

  it("opens a pair again when the learner undoes their verdict, and keeps the learner's word over a later model verdict", () => {
    const judgements: SameIdeaJudgement[] = [
      { aId: "c1", bId: "c2", verdict: "unsure", by: "model", at },
      { aId: "c1", bId: "c2", verdict: "different", by: "learner", at },
      { aId: "c2", bId: "c1", verdict: "unsure", by: "learner", at },
      { aId: "c3", bId: "c4", verdict: "unsure", by: "model", at },
      { aId: "c3", bId: "c4", verdict: "different", by: "learner", at },
      { aId: "c3", bId: "c4", verdict: "same", by: "model", at },
    ];
    expect(stackPairs({ judgements, aliases: [] })).toEqual([{ aId: "c1", bId: "c2", verdict: "unsure" }]);
  });

  it("counts the learner's word on the concepts as they read now, after an earlier merge", () => {
    // c1 was merged into c9; the model's pair was c1/c2, the learner kept c9 and c2 apart.
    const judgements: SameIdeaJudgement[] = [
      { aId: "c1", bId: "c2", verdict: "unsure", by: "model", at },
      { aId: "c9", bId: "c2", verdict: "different", by: "learner", at },
      { aId: "c5", bId: "c6", verdict: "unsure", by: "learner", at },
    ];
    expect(stackPairs({ judgements, aliases: [{ aliasId: "c1", canonicalId: "c9" }] })).toEqual([{ aId: "c5", bId: "c6", verdict: "unsure" }]);
  });
});

describe("notSamePairs: pairs the learner said are Not the same", () => {
  it("keeps the learner's latest word, never the model's", () => {
    const judgements: SameIdeaJudgement[] = [
      { aId: "c1", bId: "c2", verdict: "different", by: "learner", at },
      { aId: "c3", bId: "c4", verdict: "different", by: "model", at },
      { aId: "c5", bId: "c6", verdict: "different", by: "learner", at },
      { aId: "c6", bId: "c5", verdict: "unsure", by: "learner", at },
    ];
    expect(notSamePairs(judgements)).toEqual([{ aId: "c1", bId: "c2" }]);
  });
});

describe("nearestHeld: what the planner is told the learner holds", () => {
  it("is the held ideas nearest to the incoming ones, instead of the most recent", () => {
    const concepts = [idea("c1", [1, 0]), idea("c2", [0, 1]), idea("c3", [0.95, 0.05]), idea("c4", [1, 0]), idea("c5", [0.7, 0.7])];
    const held = new Set(["c1", "c2", "c3", "c5"]);
    expect(nearestHeld(concepts, held, ["c4"], { k: 2, floor: 0.5, limit: 40 })).toEqual(["c1", "c3"]);
  });

  it("is null when no incoming idea has an embedding yet, so the planner falls back to the most recent", () => {
    expect(nearestHeld([idea("c1", [1, 0]), idea("c4", null)], new Set(["c1"]), ["c4"], { k: 2, floor: 0, limit: 40 })).toBeNull();
  });
});

describe("plannerHeldConcepts: the planner gets each learner's nearest matches", () => {
  const held = (key: string, state: "engaged" | "demonstrated", reachedAt: string) => ({ conceptId: key, label: key.toUpperCase(), state, outcomeLabel: null, reachedAt });
  const keyed = (key: string, embedding: number[] | null) => ({ ...idea(`con_${key}`, embedding), key });

  it("names the held concepts nearest the video's ideas, by key, with their state", () => {
    const concepts = [keyed("sigmoid", [1, 0]), keyed("matrix", [0, 1]), keyed("logistic", [0.98, 0.05])];
    const ledger = [held("matrix", "demonstrated", "2026-10-20"), held("sigmoid", "engaged", "2026-10-01")];
    expect(plannerHeldConcepts(ledger, concepts, ["logistic"], [])).toEqual([{ id: "sigmoid", label: "SIGMOID", state: "engaged" }]);
  });

  it("falls back to the most recent held concepts while the video's ideas aren't embedded yet", () => {
    const concepts = [keyed("sigmoid", [1, 0]), keyed("logistic", null)];
    const ledger = [held("matrix", "demonstrated", "2026-10-20"), held("sigmoid", "engaged", "2026-10-01")];
    expect(plannerHeldConcepts(ledger, concepts, ["logistic"], []).map((c) => c.id)).toEqual(["matrix", "sigmoid"]);
  });
});

describe("the similarity floor, chosen from the labelled pairs", () => {
  const scored = SAME_IDEA_PAIRS.map((p, i) => ({ ...p, similarity: similarities.similarities[i]! }));

  it("has a similarity for every labelled pair, from the embedding model in use", () => {
    expect(SAME_IDEA_PAIRS.length).toBeGreaterThanOrEqual(100);
    expect(SAME_IDEA_PAIRS.length).toBeLessThanOrEqual(200);
    expect(similarities.similarities).toHaveLength(SAME_IDEA_PAIRS.length);
  });

  it("sends the model nearly every true Same Idea pair", () => {
    const same = scored.filter((p) => p.same);
    expect(same.filter((p) => p.similarity >= SAME_IDEA_FLOOR).length / same.length).toBeGreaterThanOrEqual(SAME_IDEA_RECALL);
  });

  it("is the floor the fixture yields less the margin, so it moves when the fixture or model does", () => {
    expect(chooseSameIdeaFloor(scored, SAME_IDEA_RECALL) - SAME_IDEA_MARGIN).toBeCloseTo(SAME_IDEA_FLOOR, 5);
  });

  it("keeps most unrelated pairs away from the model", () => {
    const unrelated = scored.filter((p) => p.kind === "unrelated");
    expect(unrelated.every((p) => p.similarity < SAME_IDEA_FLOOR)).toBe(true);
  });

  it("picks the highest floor that keeps the asked-for share of same pairs", () => {
    const pairs = [0.9, 0.8, 0.7, 0.6].map((similarity) => ({ similarity, same: true })).concat([{ similarity: 0.95, same: false }]);
    expect(chooseSameIdeaFloor(pairs, 1)).toBe(0.6);
    expect(chooseSameIdeaFloor(pairs, 0.75)).toBe(0.7);
  });
});
