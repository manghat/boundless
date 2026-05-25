import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { outcomeCandidateGenerationFixture } from "@broadly/ai-tasks";
import {
  buildOutcomeSelectionModel,
  buildOutcomeSelectionState,
  saveSecondaryOutcomes,
  selectPrimaryOutcome,
} from "../lib/outcome-selection";
import { OutcomeSelectionPanel } from "../components/outcome-selection-panel";

describe("buildOutcomeSelectionModel", () => {
  it("groups supported, partial, and extension Outcome Candidates by Bloom Lens level", () => {
    const model = buildOutcomeSelectionModel(outcomeCandidateGenerationFixture);

    expect(model.groups.map((group) => group.bloomLevel)).toEqual([
      "understand",
      "apply",
      "analyze",
      "evaluate",
      "create",
    ]);

    expect(model.groups[0]?.candidates[0]).toMatchObject({
      label: "Explain Big-O, Big-Theta, and Big-Omega notation with examples",
      status: "supported",
      rationale: "All three notations are defined and demonstrated with worked examples in the video.",
    });

    expect(model.groups[3]?.candidates[0]).toMatchObject({
      label: "Evaluate whether a complexity tradeoff is justified for a product constraint",
      status: "partial",
      rationale:
        "The video introduces worst-case and average-case tradeoffs, but does not fully walk through a defended evaluation. Gap: Learners still need a decision scenario where they weigh constraints and justify the tradeoff.",
    });

    expect(model.groups[3]?.candidates[1]).toMatchObject({
      label: "Prove the formal definition of Big-O using epsilon-delta style arguments",
      status: "extension",
      rationale: "The video uses informal definitions only; formal proof techniques are not covered.",
    });
  });

  it("selects one Primary Learning Outcome without losing Secondary Learning Outcomes", () => {
    const model = buildOutcomeSelectionModel(outcomeCandidateGenerationFixture);
    const state = buildOutcomeSelectionState(model);

    const primary = model.groups[1]!.candidates[0]!;
    const secondary = model.groups[0]!.candidates[0]!;
    const updated = selectPrimaryOutcome(state, primary.id, [secondary.id]);

    expect(updated.primaryOutcome).toMatchObject({
      candidateId: primary.id,
      label: primary.label,
      bloomLevel: primary.bloomLevel,
    });
    expect(updated.secondaryOutcomes).toEqual([
      expect.objectContaining({
        candidateId: secondary.id,
        label: secondary.label,
        bloomLevel: secondary.bloomLevel,
      }),
    ]);
  });

  it("refines the Primary Learning Outcome label while preserving the source candidate", () => {
    const model = buildOutcomeSelectionModel(outcomeCandidateGenerationFixture);
    const state = buildOutcomeSelectionState(model);
    const primary = model.groups[1]!.candidates[0]!;

    const updated = selectPrimaryOutcome(state, primary.id, [], {
      refinedLabel: "Apply asymptotic notation to choose between two sorting approaches",
    });

    expect(updated.primaryOutcome).toMatchObject({
      candidateId: primary.id,
      label: "Apply asymptotic notation to choose between two sorting approaches",
      originalLabel: primary.label,
      bloomLevel: primary.bloomLevel,
    });
  });

  it("saves Secondary Learning Outcomes without requiring a Primary Learning Outcome first", () => {
    const model = buildOutcomeSelectionModel(outcomeCandidateGenerationFixture);
    const state = buildOutcomeSelectionState(model);
    const secondary = model.groups[0]!.candidates[0]!;

    const updated = saveSecondaryOutcomes(state, [secondary.id]);

    expect(updated.primaryOutcome).toBeNull();
    expect(updated.secondaryOutcomes).toEqual([
      expect.objectContaining({
        candidateId: secondary.id,
        label: secondary.label,
      }),
    ]);
  });
});

describe("OutcomeSelectionPanel", () => {
  it("renders learner-facing Outcome Candidates grouped by Bloom Lens level and status", () => {
    const model = buildOutcomeSelectionModel(outcomeCandidateGenerationFixture);

    const html = renderToStaticMarkup(createElement(OutcomeSelectionPanel, { model }));

    expect(html).toContain("Outcome Candidates");
    expect(html).toContain("Understand");
    expect(html).toContain("Supported");
    expect(html).toContain("Apply asymptotic notation to classify common algorithm complexities");
    expect(html).toContain("Partial");
    expect(html).toContain("Evaluate whether a complexity tradeoff is justified for a product constraint");
    expect(html).toContain("Extension");
    expect(html).toContain("Design an algorithm with provably optimal asymptotic complexity for a novel problem");
  });
});
