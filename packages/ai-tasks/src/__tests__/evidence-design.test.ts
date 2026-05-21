import { describe, it, expect } from "vitest";
import {
  parseEvidenceDesign,
  evidenceDesignFixture,
} from "../tasks/evidence-design/index.js";

describe("EvidenceDesign contract", () => {
  it("parses a valid output", () => {
    const result = parseEvidenceDesign(evidenceDesignFixture);
    expect(result.rubricPreview.length).toBeGreaterThan(0);
    expect(typeof result.reflectionPrompt).toBe("string");
    expect(result.evidenceConversationPlan.turns.length).toBeGreaterThan(0);
    expect(typeof result.creationChallenge.description).toBe("string");
  });

  it("each rubric preview item has a criterion and what good looks like", () => {
    const result = parseEvidenceDesign(evidenceDesignFixture);
    for (const item of result.rubricPreview) {
      expect(typeof item.criterion).toBe("string");
      expect(typeof item.whatGoodLooksLike).toBe("string");
    }
  });

  it("creation challenge uses challenge tone fields", () => {
    const result = parseEvidenceDesign(evidenceDesignFixture);
    expect(typeof result.creationChallenge.description).toBe("string");
    expect(typeof result.creationChallenge.payoff).toBe("string");
    expect(result.creationChallenge.description.length).toBeGreaterThan(0);
    expect(result.creationChallenge.payoff.length).toBeGreaterThan(0);
  });

  it("evidence conversation plan has at least one turn with a purpose", () => {
    const result = parseEvidenceDesign(evidenceDesignFixture);
    for (const turn of result.evidenceConversationPlan.turns) {
      expect(typeof turn.prompt).toBe("string");
      expect(typeof turn.purpose).toBe("string");
    }
  });

  it("rejects output missing required fields", () => {
    expect(() => parseEvidenceDesign({})).toThrow();
    expect(() => parseEvidenceDesign({ rubricPreview: [] })).toThrow();
  });
});
