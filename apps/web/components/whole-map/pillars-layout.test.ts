import { describe, expect, it } from "vitest";
import type { WholeMap, WholeMapConcept } from "@/lib/learning/learner-map-read";
import { layoutPillars } from "./pillars-layout";

const concept = (id: string, outcomeIds: string[], depth: number): WholeMapConcept => ({ id, key: id, label: id, definition: null, nutshell: null, canBringBack: false, outcomeIds, state: "not-yet", depth, factIds: [], confidence: "foggy" });

function map(): WholeMap {
  const concepts = [
    concept("root_a", ["a"], 0),
    concept("mid_a", ["a"], 1),
    concept("top_a", ["a"], 2),
    concept("shared", ["a", "b"], 1),
    concept("root_b", ["b"], 0),
  ];
  return { outcomes: [{ id: "a", label: "Outcome A" }, { id: "b", label: "Outcome B" }], concepts, facts: [], chains: [], levels: 3, sameIdea: {} };
}

describe("layoutPillars: each outcome a pillar, each idea as high as the reasoning beneath it", () => {
  const L = layoutPillars(map(), 800, 600);
  const at = (id: string) => L.pos[id]!;
  const pillar = (id: string) => L.pillars.find((p) => p.outcomeId === id)!;

  it("stands one pillar per outcome, left to right in outcome order", () => {
    expect(L.pillars.map((p) => p.outcomeId)).toEqual(["a", "b"]);
    expect(pillar("a").x).toBeLessThan(pillar("b").x);
  });

  it("places deeper ideas higher up", () => {
    expect(at("mid_a").y).toBeLessThan(at("root_a").y);
    expect(at("top_a").y).toBeLessThan(at("mid_a").y);
  });

  it("keeps an idea in its own outcome's pillar, and a shared idea between its pillars", () => {
    const half = (pillar("a").x + pillar("b").x) / 2;
    expect(at("root_a").x).toBeLessThan(half);
    expect(at("root_b").x).toBeGreaterThan(half);
    expect(Math.abs(at("shared").x - half)).toBeLessThan((pillar("b").x - pillar("a").x) / 4);
  });

  it("makes each pillar as tall as the deepest idea in it", () => {
    expect(pillar("a").top).toBeLessThan(pillar("b").top);
    expect(pillar("a").top).toBeLessThanOrEqual(at("top_a").y);
  });

  it("draws the same picture every time", () => {
    expect(layoutPillars(map(), 800, 600).pos).toEqual(L.pos);
  });

  it("keeps every idea inside the frame", () => {
    for (const p of Object.values(L.pos)) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(L.w);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(L.h);
    }
  });
});
