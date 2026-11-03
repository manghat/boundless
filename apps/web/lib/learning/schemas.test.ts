import { describe, expect, it } from "vitest";
import { samplePlan } from "./fixtures";
import { generatedOutcomePlan, outcomePlan } from "./schemas";

describe("outcomePlan segments' nodeIds", () => {
  it("parses a stored plan from before segments named their nodes", () => {
    expect(samplePlan.segments.some((s) => "nodeIds" in s)).toBe(false);
    expect(outcomePlan.safeParse(samplePlan).success).toBe(true);
  });

  it("parses a plan whose segments name the map nodes they teach", () => {
    const plan = { ...samplePlan, segments: samplePlan.segments.map((s, i) => ({ ...s, nodeIds: i === 0 ? [] : [samplePlan.map.nodes[0]!.id] })) };
    const parsed = outcomePlan.parse(plan);
    expect(parsed.segments[1]?.nodeIds).toEqual([samplePlan.map.nodes[0]!.id]);
  });

  it("asks the planner for nodeIds on every segment, so new plans always record them", () => {
    expect(generatedOutcomePlan.safeParse(samplePlan).success).toBe(false);
    const plan = { ...samplePlan, segments: samplePlan.segments.map((s) => ({ ...s, nodeIds: [] })) };
    expect(generatedOutcomePlan.safeParse(plan).success).toBe(true);
  });
});
