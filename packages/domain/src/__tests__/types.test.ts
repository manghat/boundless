import { describe, it, expect } from "vitest";
import {
  ProgressState,
  LearningGapKind,
  EvidenceKind,
  FitVerdict,
  SegmentFit,
  CoverageGapSeverity,
  ResourceProvenanceSource,
  ResourceFreshnessStatus,
  isValidProgressState,
  isValidLearningGapKind,
  isValidEvidenceKind,
  isValidFitVerdict,
  isValidSegmentFit,
  isValidCoverageGapSeverity,
  isValidResourceProvenanceSource,
  isValidResourceFreshnessStatus,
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

describe("FitVerdict", () => {
  it("defines the three resource-fit verdict levels", () => {
    expect(FitVerdict.High).toBe("high");
    expect(FitVerdict.Partial).toBe("partial");
    expect(FitVerdict.Low).toBe("low");
  });

  it("validates known fit verdicts", () => {
    expect(isValidFitVerdict("high")).toBe(true);
    expect(isValidFitVerdict("partial")).toBe(true);
    expect(isValidFitVerdict("low")).toBe(true);
    expect(isValidFitVerdict("mediocre")).toBe(false);
    expect(isValidFitVerdict("")).toBe(false);
  });
});

describe("SegmentFit", () => {
  it("defines per-segment fit values", () => {
    expect(SegmentFit.High).toBe("high");
    expect(SegmentFit.Partial).toBe("partial");
    expect(SegmentFit.Skip).toBe("skip");
  });

  it("validates known segment fit values", () => {
    expect(isValidSegmentFit("high")).toBe(true);
    expect(isValidSegmentFit("partial")).toBe(true);
    expect(isValidSegmentFit("skip")).toBe(true);
    expect(isValidSegmentFit("nope")).toBe(false);
  });
});

describe("CoverageGapSeverity", () => {
  it("defines coverage gap severity levels", () => {
    expect(CoverageGapSeverity.Minor).toBe("minor");
    expect(CoverageGapSeverity.Moderate).toBe("moderate");
    expect(CoverageGapSeverity.Significant).toBe("significant");
  });

  it("validates known severity values", () => {
    expect(isValidCoverageGapSeverity("minor")).toBe(true);
    expect(isValidCoverageGapSeverity("significant")).toBe(true);
    expect(isValidCoverageGapSeverity("critical")).toBe(false);
  });
});

describe("ResourceProvenanceSource", () => {
  it("defines where a candidate resource came from", () => {
    expect(ResourceProvenanceSource.LearnerImport).toBe("learner-import");
    expect(ResourceProvenanceSource.CuratedLibrary).toBe("curated-library");
    expect(ResourceProvenanceSource.AgentSuggestion).toBe("agent-suggestion");
    expect(ResourceProvenanceSource.ExternalSearch).toBe("external-search");
  });

  it("validates known provenance sources", () => {
    expect(isValidResourceProvenanceSource("learner-import")).toBe(true);
    expect(isValidResourceProvenanceSource("agent-suggestion")).toBe(true);
    expect(isValidResourceProvenanceSource("unknown-source")).toBe(false);
  });
});

describe("ResourceFreshnessStatus", () => {
  it("differentiates verified, unverified, and stale freshness", () => {
    expect(ResourceFreshnessStatus.Verified).toBe("verified");
    expect(ResourceFreshnessStatus.Unverified).toBe("unverified");
    expect(ResourceFreshnessStatus.Stale).toBe("stale");
  });

  it("validates known freshness statuses", () => {
    expect(isValidResourceFreshnessStatus("verified")).toBe(true);
    expect(isValidResourceFreshnessStatus("stale")).toBe(true);
    expect(isValidResourceFreshnessStatus("brand-new")).toBe(false);
  });
});
