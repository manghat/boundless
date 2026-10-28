import { describe, expect, it } from "vitest";
import { addCoverage, coveredFraction, deriveNodeStates, mergeMaps } from "./map";
import { parseYouTubeId } from "./youtube";
import type { MapNode } from "./schemas";

const node = (id: string, extra: Partial<MapNode> = {}): MapNode => ({
  id, label: id, description: "", role: "core", bloom: "understand", coverage: "not-covered", ...extra,
});

describe("mergeMaps", () => {
  it("keeps the existing goal and remaps incoming goal edges onto it", () => {
    const merged = mergeMaps(
      { nodes: [node("goal-a", { role: "goal" }), node("x")], edges: [{ from: "x", to: "goal-a", type: "supports" }] },
      { nodes: [node("goal-b", { role: "goal" }), node("y", { coverage: "covered" })], edges: [{ from: "y", to: "goal-b", type: "supports" }] },
    );
    expect(merged.nodes.filter((n) => n.role === "goal").map((n) => n.id)).toEqual(["goal-a"]);
    expect(merged.edges).toContainEqual({ from: "y", to: "goal-a", type: "supports" });
  });

  it("upgrades coverage but never downgrades it, and keeps the learner-facing label", () => {
    const merged = mergeMaps(
      { nodes: [node("x", { label: "Mine", coverage: "partial" })], edges: [] },
      { nodes: [node("x", { label: "Theirs", coverage: "covered" })], edges: [] },
    );
    expect(merged.nodes[0]).toMatchObject({ label: "Mine", coverage: "covered" });
    const again = mergeMaps(merged, { nodes: [node("x", { coverage: "not-covered" })], edges: [] });
    expect(again.nodes[0]?.coverage).toBe("covered");
  });

  it("drops edges pointing at unknown nodes", () => {
    const merged = mergeMaps({ nodes: [node("x")], edges: [] }, { nodes: [], edges: [{ from: "x", to: "ghost", type: "supports" }] });
    expect(merged.edges).toEqual([]);
  });
});

describe("coverage", () => {
  it("merges overlapping and nearly-adjacent ranges", () => {
    let r = addCoverage([], [10, 20]);
    r = addCoverage(r, [21, 30]);
    r = addCoverage(r, [50, 40]);
    expect(r).toEqual([[10, 30], [40, 50]]);
  });
  it("computes covered fraction of a span", () => {
    expect(coveredFraction([[0, 5], [10, 15]], 0, 20)).toBe(0.5);
  });
});

describe("parseYouTubeId", () => {
  it.each([
    ["https://www.youtube.com/watch?v=aircAruvnKk&t=30", "aircAruvnKk"],
    ["youtu.be/aircAruvnKk", "aircAruvnKk"],
    ["https://youtube.com/shorts/aircAruvnKk", "aircAruvnKk"],
    ["aircAruvnKk", "aircAruvnKk"],
    ["https://example.com/watch?v=aircAruvnKk", null],
  ])("%s", (input, id) => expect(parseYouTubeId(input)).toBe(id));
});

describe("deriveNodeStates", () => {
  const nodes = [node("seen", { coverage: "covered" }), node("unseen"), node("held", { coverage: "partial" })];

  it("puts a node a resource covers in view, and nothing further, however much was watched", () => {
    expect(deriveNodeStates({ nodes, progress: {} })).toEqual({ seen: "in-view", unseen: "not-yet", held: "in-view" });
  });

  it("moves a node only to the state the learner accepted", () => {
    const progress = { held: { state: "engaged" as const, evidenceIds: [], updatedAt: "2026-10-27T10:00:00.000Z" } };
    expect(deriveNodeStates({ nodes, progress }).held).toBe("engaged");
  });
});
