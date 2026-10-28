import { describe, expect, it } from "vitest";
import { practiceEligible, type PracticeFactRecord } from "./learner-map-practice";

const region = {
  nodes: [
    { id: "goal", label: "Attention", description: "", role: "goal" as const, bloom: "apply" as const, coverage: "covered" as const },
    { id: "softmax", label: "Softmax", description: "", role: "core" as const, bloom: "understand" as const, coverage: "covered" as const },
    { id: "queries-keys", label: "Queries & keys", description: "", role: "core" as const, bloom: "understand" as const, coverage: "covered" as const },
  ],
  conceptIds: { softmax: "con_softmax", "queries-keys": "con_qk" },
};

const taught = (id: string, conceptId: string, at = "2026-10-20T10:00:00Z"): PracticeFactRecord => ({
  id,
  conceptId,
  statement: `${id} statement`,
  source: { kind: "untangle-step", untangleId: "unt_1", stopKey: "softmax", factSlug: id },
  createdAt: at,
});
const fromVideo = (id: string, conceptId: string, segmentIndex: number): PracticeFactRecord => ({
  id,
  conceptId,
  statement: `${id} statement`,
  source: { kind: "video-understanding", resourceId: "res_1", externalId: "yt1", segmentIndex, factSlug: id },
  createdAt: "2026-10-01T10:00:00Z",
});

describe("Which Facts a Practice Session may set", () => {
  it("only Facts the learner has met: taught by an Untangle, or in a segment they watched", () => {
    const facts = [taught("t1", "con_softmax"), fromVideo("watched", "con_softmax", 0), fromVideo("unwatched", "con_softmax", 1)];
    const out = practiceEligible(region, [], facts, [{ resourceId: "res_1", segmentIndex: 0, watchedAt: "2026-10-25T09:00:00Z" }]);
    expect(out.map((f) => f.id).sort()).toEqual(["t1", "watched"]);
  });

  it("a Fact planned by Straight to practice counts as met from when it was planned", () => {
    const planned: PracticeFactRecord = { id: "p1", conceptId: "con_softmax", statement: "s", source: { kind: "straight-to-practice", practiceId: "prc_1", stopKey: "softmax", factSlug: "p1" }, createdAt: "2026-10-27T10:00:00Z" };
    expect(practiceEligible(region, [], [planned], []).map((f) => [f.id, f.metAt])).toEqual([["p1", "2026-10-27T10:00:00.000Z"]]);
  });

  it("a migrated statement is never met", () => {
    const migrated: PracticeFactRecord = { id: "m1", conceptId: "con_softmax", statement: "s", source: { kind: "migration", outcomeId: "out_1", nodeId: "softmax" }, createdAt: "2026-10-01T00:00:00Z" };
    expect(practiceEligible(region, [], [migrated], [])).toEqual([]);
  });

  it("a migrated statement carrying a converted Follow-up's due date counts as met", () => {
    const migrated: PracticeFactRecord = { id: "m1", conceptId: "con_softmax", statement: "s", source: { kind: "migration", outcomeId: "out_1", nodeId: "softmax" }, createdAt: "2026-10-01T00:00:00Z" };
    expect(practiceEligible(region, [], [migrated], [], {}, { m1: "2026-10-01T00:00:00.000Z" }).map((f) => [f.id, f.metAt])).toEqual([["m1", "2026-10-01T00:00:00.000Z"]]);
  });

  it("dates a Fact from when it was met: taught, or first watched", () => {
    const out = practiceEligible(region, [], [taught("t1", "con_softmax"), fromVideo("v1", "con_qk", 2)], [
      { resourceId: "res_1", segmentIndex: 2, watchedAt: "2026-10-26T09:00:00Z" },
      { resourceId: "res_1", segmentIndex: 2, watchedAt: "2026-10-25T09:00:00Z" },
    ]);
    expect(Object.fromEntries(out.map((f) => [f.id, f.metAt]))).toEqual({ t1: "2026-10-20T10:00:00.000Z", v1: "2026-10-25T09:00:00.000Z" });
  });

  it("keeps to the region, and to the concepts the learner chose", () => {
    const facts = [taught("s1", "con_softmax"), taught("q1", "con_qk"), taught("elsewhere", "con_other")];
    expect(practiceEligible(region, [], facts, []).map((f) => f.id).sort()).toEqual(["q1", "s1"]);
    expect(practiceEligible(region, ["queries-keys"], facts, [])).toEqual([
      { id: "q1", conceptKey: "queries-keys", conceptLabel: "Queries & keys", statement: "q1 statement", metAt: "2026-10-20T10:00:00.000Z" },
    ]);
  });

  it("reads a merged-away concept's Facts under the concept it is the Same Idea as", () => {
    const out = practiceEligible(region, ["softmax"], [taught("s1", "con_old_softmax")], [], { con_old_softmax: "con_softmax" });
    expect(out.map((f) => f.conceptKey)).toEqual(["softmax"]);
  });
});
