import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resourceFitHighFitFixture } from "@broadly/ai-tasks";
import type { CalibrationState } from "@/lib/calibration";
import { buildAnalysisSnapshotBasis } from "@/lib/analysis-snapshot";
import {
  ComputedFitSection,
  type ComputedFitSectionState,
} from "@/components/computed-fit-section";

const calibration: CalibrationState = {
  familiarity: "some",
  intendedUse: "career",
  preferredPath: "hands-on",
  priorApplication: "some",
};

const outcome = {
  label: "Apply asymptotic notation",
  bloomLevel: "apply",
  rationale: "Practice classifying examples.",
};

const fitState: ComputedFitSectionState = {
  kind: "computed",
  outcomeId: "abc123def4567890",
  outcomeSnapshot: outcome,
  analysisSnapshot: { basis: buildAnalysisSnapshotBasis({ outcome, calibration }) },
  isFallbackStale: false,
  fit: resourceFitHighFitFixture,
  calibrationSnapshot: calibration,
  projectionVersion: 1,
};

describe("ComputedFitSection (lazy-loaded downstream panels)", () => {
  it("renders the Resource Fit and all downstream panels once fit is computed", () => {
    const html = renderToStaticMarkup(
      createElement(ComputedFitSection, {
        fitState,
        currentCalibration: calibration,
        currentOutcome: outcome,
        onStart: () => {},
        resourceId: "youtube:abc",
      }),
    );

    expect(html).toContain('data-testid="analysis-snapshot-basis"');
    expect(html).toContain('data-testid="resource-fit-recommended"');
    expect(html).toContain('data-testid="learning-queue"');
    expect(html).toContain('data-testid="learning-gaps"');
    expect(html).toContain('id="evidence-assessment-title"'); // evidence assessment panel
    expect(html).toContain("Evidence Design");
  });
});
