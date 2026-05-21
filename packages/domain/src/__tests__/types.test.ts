import { describe, it, expect } from "vitest";
import {
  ProgressState,
  LearningGapKind,
  EvidenceKind,
  isValidProgressState,
  isValidLearningGapKind,
  isValidEvidenceKind,
} from "../types.js";

describe("ProgressState", () => {
  it("defines all learner-facing progress labels", () => {
    expect(ProgressState.NotStarted).toBe("not-started");
    expect(ProgressState.Exploring).toBe("exploring");
    expect(ProgressState.Developing).toBe("developing");
    expect(ProgressState.Demonstrated).toBe("demonstrated");
  });

  it("validates known progress states", () => {
    expect(isValidProgressState("not-started")).toBe(true);
    expect(isValidProgressState("demonstrated")).toBe(true);
    expect(isValidProgressState("mastered")).toBe(false);
    expect(isValidProgressState("")).toBe(false);
  });
});

describe("LearningGapKind", () => {
  it("defines all gap types from the domain", () => {
    expect(LearningGapKind.Prerequisite).toBe("prerequisite");
    expect(LearningGapKind.Coverage).toBe("coverage");
    expect(LearningGapKind.Transfer).toBe("transfer");
    expect(LearningGapKind.Evidence).toBe("evidence");
    expect(LearningGapKind.NextLevel).toBe("next-level");
  });

  it("validates known gap kinds", () => {
    expect(isValidLearningGapKind("prerequisite")).toBe(true);
    expect(isValidLearningGapKind("next-level")).toBe(true);
    expect(isValidLearningGapKind("weakness")).toBe(false);
  });
});

describe("EvidenceKind", () => {
  it("defines all supported evidence types for the first learning loop", () => {
    expect(EvidenceKind.ReflectionNote).toBe("reflection-note");
    expect(EvidenceKind.EvidenceConversation).toBe("evidence-conversation");
    expect(EvidenceKind.CreationArtifact).toBe("creation-artifact");
  });

  it("validates known evidence kinds", () => {
    expect(isValidEvidenceKind("reflection-note")).toBe(true);
    expect(isValidEvidenceKind("essay")).toBe(false);
  });
});
