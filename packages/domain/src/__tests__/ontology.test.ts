import { describe, it, expect } from "vitest";
import { OntologyRelationshipType } from "../ontology.js";

describe("OntologyRelationshipType", () => {
  it("defines all typed ontology relationships", () => {
    expect(OntologyRelationshipType.Prerequisite).toBe("prerequisite");
    expect(OntologyRelationshipType.PartOf).toBe("part-of");
    expect(OntologyRelationshipType.AdjacentTo).toBe("adjacent-to");
    expect(OntologyRelationshipType.Supports).toBe("supports");
    expect(OntologyRelationshipType.LeavesGap).toBe("leaves-gap");
    expect(OntologyRelationshipType.Proves).toBe("proves");
    expect(OntologyRelationshipType.NextLevel).toBe("next-level");
  });

  it("has no duplicate values", () => {
    const values = Object.values(OntologyRelationshipType);
    expect(new Set(values).size).toBe(values.length);
  });
});
