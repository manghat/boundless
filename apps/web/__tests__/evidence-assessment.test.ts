import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { EvidenceKind } from "@broadly/domain";
import { evidenceDesignFixture } from "@broadly/ai-tasks";
import {
  assessSubmittedEvidence,
  type EvidenceAssessmentModel,
} from "@/lib/evidence-assessment";
import { EvidenceAssessmentPanel } from "@/components/evidence-assessment-panel";

describe("assessSubmittedEvidence", () => {
  const baseInput = {
    primaryOutcomeLabel: "Apply asymptotic notation",
    rubricPreview: evidenceDesignFixture.rubricPreview,
  };

  it("proposes demonstrated progress for strong evidence that satisfies the rubric", () => {
    const result = assessSubmittedEvidence({
      ...baseInput,
      kind: EvidenceKind.ReflectionNote,
      content:
        "Big-O is an upper bound on growth. My original example is merge sort, which is O(n log n) because every level touches n items and the splits create log n levels. I would not call that Theta unless I also argued the lower bound.",
    });

    expect(result.rubricResults.map((r) => r.satisfied)).toEqual([true, true, true]);
    expect(result.evidenceCoverage.scope).toBe("broad-outcome");
    expect(result.resourceCoverage.state).toBe("seen");
    expect(result.demonstratedProgress.currentState).toBe("developing");
    expect(result.progressUpdateProposal).toMatchObject({
      proposedState: "demonstrated",
      requiresConfirmation: true,
    });
  });

  it("keeps partial evidence scoped to a narrow concept", () => {
    const result = assessSubmittedEvidence({
      ...baseInput,
      kind: EvidenceKind.EvidenceConversation,
      content:
        "Big-O means the upper bound. I think binary search is O(log n) because the search space gets cut down each step.",
    });

    expect(result.evidenceCoverage.scope).toBe("narrow-concept");
    expect(result.progressUpdateProposal).toMatchObject({
      proposedState: "developing",
      requiresConfirmation: true,
    });
  });

  it("does not propose progress for evidence that misses the rubric", () => {
    const result = assessSubmittedEvidence({
      ...baseInput,
      kind: EvidenceKind.CreationArtifact,
      content: "I watched the video and it made sense.",
    });

    expect(result.evidenceCoverage.scope).toBe("insufficient");
    expect(result.progressUpdateProposal).toBeUndefined();
    expect(result.demonstratedProgress.currentState).toBe("not-started");
  });
});

describe("EvidenceAssessmentPanel", () => {
  it("renders submission choices, separates resource coverage from demonstrated progress, and requires confirmation", () => {
    const assessment: EvidenceAssessmentModel = assessSubmittedEvidence({
      primaryOutcomeLabel: "Apply asymptotic notation",
      rubricPreview: evidenceDesignFixture.rubricPreview,
      kind: EvidenceKind.ReflectionNote,
      content:
        "Big-O is an upper bound on growth. My original example is merge sort, which is O(n log n) because every level touches n items and the splits create log n levels. I would not call that Theta unless I also argued the lower bound.",
    });

    const html = renderToStaticMarkup(
      createElement(EvidenceAssessmentPanel, {
        primaryOutcomeLabel: "Apply asymptotic notation",
        evidenceDesign: evidenceDesignFixture,
        initialAssessment: assessment,
      }),
    );

    expect(html).toContain("Submit Learning Evidence");
    expect(html).toContain("Reflection Note");
    expect(html).toContain("Evidence Conversation");
    expect(html).toContain("Creation Artifact");
    expect(html).toContain("Resource Coverage");
    expect(html).toContain("Seen");
    expect(html).toContain("Demonstrated Progress");
    expect(html).toContain("Confirm progress update");
  });
});
