import { describe, expect, it } from "vitest";
import {
  resourceFitHighFitFixture,
  resourceFitPartialFitFixture,
} from "@broadly/ai-tasks";
import { EMPTY_CALIBRATION, type CalibrationState } from "@/lib/calibration";
import {
  buildLearningGaps,
  type ResourceCandidate,
} from "@/lib/learning-gaps";

const BASE_CALIBRATION: CalibrationState = {
  familiarity: "some",
  intendedUse: "curiosity",
  preferredPath: "deep-dive",
  priorApplication: "some",
};

describe("buildLearningGaps", () => {
  it("renders coverage and evidence gaps for a high-fit resource", () => {
    const { gaps, pockets } = buildLearningGaps({
      resourceId: "youtube:fit",
      primaryOutcomeLabel: "Apply asymptotic notation",
      fit: resourceFitHighFitFixture,
      calibration: BASE_CALIBRATION,
    });

    expect(gaps.map((g) => g.kind)).toEqual(["coverage", "evidence"]);
    const coverage = gaps[0]!;
    expect(coverage.severity).toBe("moderate");
    expect(coverage.outcomeTie).toContain("Apply asymptotic notation");
    expect(pockets).toHaveLength(2);
    expect(pockets[0]?.gapId).toBe(coverage.id);
    expect(pockets[0]?.resourceCriteria.length).toBeGreaterThan(0);
    expect(pockets[0]?.candidates).toEqual([]);
  });

  it("surfaces prerequisite, transfer, and next-level gaps from calibration and salvage note", () => {
    const calibration: CalibrationState = {
      familiarity: "new",
      intendedUse: "project",
      preferredPath: "hands-on",
      priorApplication: "none",
    };

    const { gaps } = buildLearningGaps({
      resourceId: "youtube:partial",
      primaryOutcomeLabel: "Evaluate algorithmic tradeoffs",
      fit: resourceFitPartialFitFixture,
      calibration,
    });

    const kinds = gaps.map((g) => g.kind);
    expect(kinds).toContain("prerequisite");
    expect(kinds).toContain("transfer");
    expect(kinds).toContain("evidence");
    expect(kinds).toContain("next-level");

    const nextLevel = gaps.find((g) => g.kind === "next-level")!;
    expect(nextLevel.description).toBe(
      resourceFitPartialFitFixture.wholeResourceFit.salvageNote,
    );
    expect(nextLevel.outcomeTie).toContain("Evaluate algorithmic tradeoffs");
  });

  it("produces a structured exploration pocket per gap with closure target and criteria", () => {
    const { gaps, pockets } = buildLearningGaps({
      resourceId: "youtube:partial",
      primaryOutcomeLabel: "Evaluate algorithmic tradeoffs",
      fit: resourceFitPartialFitFixture,
      calibration: {
        familiarity: "new",
        intendedUse: "project",
        preferredPath: "hands-on",
        priorApplication: "none",
      },
    });

    expect(pockets).toHaveLength(gaps.length);
    for (const pocket of pockets) {
      expect(pocket.gapClosureTarget).toBeTruthy();
      expect(pocket.resourceCriteria.length).toBeGreaterThanOrEqual(2);
      expect(pocket.candidates).toEqual([]);
    }

    const transferPocket = pockets.find(
      (p) => p.gapId.endsWith(":gap:transfer:project"),
    )!;
    expect(transferPocket.gapClosureTarget).toContain("project");
  });

  it("attaches candidates with explicit provenance and freshness when injected", () => {
    const candidate: ResourceCandidate = {
      id: "candidate:practice-set",
      title: "Big-O classification drills",
      url: "https://example.test/big-o-drills",
      provenance: {
        source: "curated-library",
        attribution: "Algorithms 101 — open courseware",
        sourceUrl: "https://example.test/algorithms-101",
      },
      freshness: {
        status: "unverified",
        lastVerifiedAt: null,
        note: "Resource freshness has not been re-checked against the source.",
      },
    };
    const evidenceGapId = "youtube:fit:gap:evidence:demonstrate";

    const { pockets } = buildLearningGaps({
      resourceId: "youtube:fit",
      primaryOutcomeLabel: "Apply asymptotic notation",
      fit: resourceFitHighFitFixture,
      calibration: BASE_CALIBRATION,
      candidatesByGapId: { [evidenceGapId]: [candidate] },
    });

    const evidencePocket = pockets.find((p) => p.gapId === evidenceGapId)!;
    expect(evidencePocket.candidates).toHaveLength(1);
    const attached = evidencePocket.candidates[0]!;
    expect(attached.provenance.source).toBe("curated-library");
    expect(attached.provenance.attribution).toBe(
      "Algorithms 101 — open courseware",
    );
    expect(attached.freshness.status).toBe("unverified");
    expect(attached.freshness.lastVerifiedAt).toBeNull();
  });

  it("emits no gaps for empty calibration beyond the always-on evidence gap", () => {
    const { gaps } = buildLearningGaps({
      resourceId: "youtube:fit",
      primaryOutcomeLabel: "Apply asymptotic notation",
      fit: { ...resourceFitHighFitFixture, coverageGaps: [] },
      calibration: EMPTY_CALIBRATION,
    });

    expect(gaps.map((g) => g.kind)).toEqual(["evidence"]);
  });
});
