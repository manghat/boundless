import { describe, expect, it } from "vitest";
import { resourceFitHighFitFixture } from "@broadly/ai-tasks";
import {
  buildEvidenceDesign,
  buildEvidenceQueueItems,
} from "@/lib/evidence-design";

describe("buildEvidenceDesign", () => {
  it("builds a rubric preview and three evidence options for the selected outcome", () => {
    const design = buildEvidenceDesign({
      primaryOutcomeLabel: "Apply asymptotic notation to classify common algorithm complexities",
      bloomLevel: "apply",
      fit: resourceFitHighFitFixture,
    });

    expect(design.rubricPreview).toHaveLength(3);
    expect(design.rubricPreview[0]).toMatchObject({
      criterion: "Apply-level demonstration",
    });
    expect(design.reflectionPrompt).toContain("Apply asymptotic notation");
    expect(design.evidenceConversationPlan.turns).toHaveLength(3);
    expect(design.creationChallenge.description).toContain("Apply asymptotic notation");
    expect(design.creationChallenge.payoff).toContain("proof");
  });

  it("ties evidence prompts to visible learning gaps when Resource Fit exposes them", () => {
    const design = buildEvidenceDesign({
      primaryOutcomeLabel: "Apply asymptotic notation to classify common algorithm complexities",
      bloomLevel: "apply",
      fit: resourceFitHighFitFixture,
    });

    const visibleGap = resourceFitHighFitFixture.coverageGaps[0]?.description;
    expect(visibleGap).toBeTruthy();
    expect(design.rubricPreview[1]?.whatGoodLooksLike).toContain(visibleGap);
    expect(design.reflectionPrompt).toContain(visibleGap);
    expect(design.evidenceConversationPlan.turns[1]?.prompt).toContain(visibleGap);
  });
});

describe("buildEvidenceQueueItems", () => {
  it("turns reflection, conversation, and creation options into stable evidence queue items", () => {
    const design = buildEvidenceDesign({
      primaryOutcomeLabel: "Apply asymptotic notation to classify common algorithm complexities",
      bloomLevel: "apply",
      fit: resourceFitHighFitFixture,
    });

    const items = buildEvidenceQueueItems({
      resourceId: "youtube:fit",
      design,
    });

    expect(items.map((item) => item.id)).toEqual([
      "youtube:fit:evidence:reflection",
      "youtube:fit:evidence:conversation",
      "youtube:fit:evidence:creation",
    ]);
    expect(items.every((item) => item.kind === "evidence")).toBe(true);
    expect(items[0]).toMatchObject({
      label: "Write a reflection note",
      status: "ready",
      confidence: "medium",
    });
    expect(items[2]?.label).toBe("Start a creation challenge");
  });
});
