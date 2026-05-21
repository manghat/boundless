import { describe, it, expect } from "vitest";
import {
  parseOutcomeCenteredMapping,
  outcomeCenteredMappingFixture,
} from "../tasks/outcome-centered-mapping/index.js";

describe("OutcomeCenteredMapping contract", () => {
  it("parses a valid output", () => {
    const result = parseOutcomeCenteredMapping(outcomeCenteredMappingFixture);
    expect(result.ontologyNodes.length).toBeGreaterThan(0);
    expect(result.ontologyEdges.length).toBeGreaterThan(0);
    expect(result.learningGaps.length).toBeGreaterThan(0);
    expect(result.resourceFit).toBeDefined();
    expect(result.queueItems.length).toBeGreaterThan(0);
  });

  it("each ontology edge references valid node IDs and has a typed relationship", () => {
    const result = parseOutcomeCenteredMapping(outcomeCenteredMappingFixture);
    const nodeIds = new Set(result.ontologyNodes.map((n) => n.id));
    for (const edge of result.ontologyEdges) {
      expect(nodeIds.has(edge.fromNodeId)).toBe(true);
      expect(nodeIds.has(edge.toNodeId)).toBe(true);
      expect(typeof edge.relationshipType).toBe("string");
      expect(edge.relationshipType.length).toBeGreaterThan(0);
    }
  });

  it("each learning gap has a kind, label, and rationale", () => {
    const result = parseOutcomeCenteredMapping(outcomeCenteredMappingFixture);
    for (const gap of result.learningGaps) {
      expect(typeof gap.kind).toBe("string");
      expect(typeof gap.label).toBe("string");
      expect(typeof gap.rationale).toBe("string");
    }
  });

  it("resource fit has a level and rationale", () => {
    const result = parseOutcomeCenteredMapping(outcomeCenteredMappingFixture);
    expect(["low", "medium", "high"]).toContain(result.resourceFit.level);
    expect(typeof result.resourceFit.rationale).toBe("string");
  });

  it("each queue item has a kind and label", () => {
    const result = parseOutcomeCenteredMapping(outcomeCenteredMappingFixture);
    for (const item of result.queueItems) {
      expect(typeof item.kind).toBe("string");
      expect(typeof item.label).toBe("string");
    }
  });

  it("rejects output missing ontology nodes", () => {
    expect(() => parseOutcomeCenteredMapping({})).toThrow();
    expect(() =>
      parseOutcomeCenteredMapping({
        ontologyNodes: [],
        ontologyEdges: [],
        learningGaps: [],
        resourceFit: { level: "high", rationale: "x" },
        queueItems: [],
      })
    ).toThrow();
  });
});
