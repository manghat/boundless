import { describe, expect, it } from "vitest";
import {
  buildAnalysisSnapshotBasis,
  getAnalysisSnapshotStaleness,
} from "@/lib/analysis-snapshot";
import type { CalibrationState } from "@/lib/calibration";

const calibration: CalibrationState = {
  familiarity: "some",
  intendedUse: "career",
  preferredPath: "hands-on",
  priorApplication: "some",
};

const basis = buildAnalysisSnapshotBasis({
  outcome: {
    label: "Apply asymptotic notation",
    bloomLevel: "apply",
    rationale: "Practice classifying examples.",
  },
  calibration,
});

describe("analysis snapshot staleness", () => {
  it("reports fresh when the current outcome and calibration match the snapshot basis", () => {
    const result = getAnalysisSnapshotStaleness(basis, {
      outcome: {
        label: "Apply asymptotic notation",
        bloomLevel: "apply",
        rationale: "Practice classifying examples.",
      },
      calibration,
    });

    expect(result).toEqual({ isStale: false, reasons: [] });
  });

  it("reports outcome and calibration changes without treating the old basis as invalid", () => {
    const result = getAnalysisSnapshotStaleness(basis, {
      outcome: {
        label: "Apply Big-O in code review",
        bloomLevel: "apply",
        rationale: "Practice classifying examples.",
      },
      calibration: { ...calibration, familiarity: "strong" },
    });

    expect(result.isStale).toBe(true);
    expect(result.reasons).toEqual(["outcome", "calibration"]);
  });
});
