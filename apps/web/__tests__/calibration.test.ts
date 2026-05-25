import { describe, expect, it } from "vitest";
import {
  CALIBRATION_PROMPTS,
  EMPTY_CALIBRATION,
  applyCalibrationAnswer,
  deriveCalibrationGuidance,
  isCalibrationComplete,
  type CalibrationState,
} from "@/lib/calibration";
import {
  buildOutcomeSelectionModel,
  buildOutcomeSelectionState,
  selectPrimaryOutcome,
} from "@/lib/outcome-selection";
import { demoOutcomeCandidateGeneration } from "@/lib/demo-outcome-candidates";

describe("learner calibration", () => {
  it("has at most 4 prompts (Acceptance: low-effort)", () => {
    expect(CALIBRATION_PROMPTS.length).toBeLessThanOrEqual(4);
  });

  it("captures familiarity, intended use, preferred path, and prior application", () => {
    const fields = CALIBRATION_PROMPTS.map((p) => p.field);
    expect(fields).toEqual([
      "familiarity",
      "intendedUse",
      "preferredPath",
      "priorApplication",
    ]);
  });

  it("starts incomplete until all four answers are set", () => {
    let state: CalibrationState = EMPTY_CALIBRATION;
    expect(isCalibrationComplete(state)).toBe(false);
    state = applyCalibrationAnswer(state, "familiarity", "new");
    state = applyCalibrationAnswer(state, "intendedUse", "project");
    state = applyCalibrationAnswer(state, "preferredPath", "hands-on");
    expect(isCalibrationComplete(state)).toBe(false);
    state = applyCalibrationAnswer(state, "priorApplication", "none");
    expect(isCalibrationComplete(state)).toBe(true);
  });

  it("returns no guidance until an outcome and at least one answer exist", () => {
    expect(deriveCalibrationGuidance(EMPTY_CALIBRATION, null)).toBeNull();
    expect(deriveCalibrationGuidance(EMPTY_CALIBRATION, "Apply Big-O")).toBeNull();
  });

  it("changes visible guidance immediately when familiarity changes", () => {
    const outcome = "Apply Big-O to working code";
    const newcomerState = applyCalibrationAnswer(EMPTY_CALIBRATION, "familiarity", "new");
    const expertState = applyCalibrationAnswer(EMPTY_CALIBRATION, "familiarity", "strong");

    const newcomerGuidance = deriveCalibrationGuidance(newcomerState, outcome);
    const expertGuidance = deriveCalibrationGuidance(expertState, outcome);

    expect(newcomerGuidance).toContain("start from the foundations");
    expect(expertGuidance).toContain("extend what you already know");
    expect(newcomerGuidance).not.toEqual(expertGuidance);
  });

  it("changes guidance when preferred path flips between overview and hands-on", () => {
    const outcome = "Apply Big-O";
    const baseState = applyCalibrationAnswer(EMPTY_CALIBRATION, "familiarity", "some");
    const overview = deriveCalibrationGuidance(
      applyCalibrationAnswer(baseState, "preferredPath", "overview"),
      outcome,
    );
    const handsOn = deriveCalibrationGuidance(
      applyCalibrationAnswer(baseState, "preferredPath", "hands-on"),
      outcome,
    );
    expect(overview).toContain("shorter segments");
    expect(handsOn).toContain("build something");
    expect(overview).not.toEqual(handsOn);
  });

  it("does not mutate outcome selection state (calibration is not Learning Evidence)", () => {
    const model = buildOutcomeSelectionModel(demoOutcomeCandidateGeneration);
    const initialSelection = buildOutcomeSelectionState(model);
    const candidateId = model.groups[0]!.candidates[0]!.id;
    const selection = selectPrimaryOutcome(initialSelection, candidateId, []);

    let calibration: CalibrationState = EMPTY_CALIBRATION;
    calibration = applyCalibrationAnswer(calibration, "familiarity", "strong");
    calibration = applyCalibrationAnswer(calibration, "priorApplication", "extensive");

    // Selection must be untouched. Calibration is guidance context only.
    expect(selection.primaryOutcome?.candidateId).toBe(candidateId);
    expect("demonstratedProgress" in (selection as object)).toBe(false);
    expect("evidence" in (selection as object)).toBe(false);
    expect("calibration" in (selection as object)).toBe(false);
  });
});
