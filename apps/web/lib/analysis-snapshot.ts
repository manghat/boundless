import type { CalibrationState } from "@/lib/calibration";

export interface AnalysisSnapshotOutcomeBasis {
  readonly label: string;
  readonly bloomLevel: string;
  readonly rationale: string;
}

export interface AnalysisSnapshotCalibrationBasis {
  readonly familiarity: string;
  readonly intendedUse: string;
  readonly preferredPath: string;
  readonly priorApplication: string;
}

export interface AnalysisSnapshotBasis {
  readonly outcome: AnalysisSnapshotOutcomeBasis;
  readonly calibration: AnalysisSnapshotCalibrationBasis;
}

export type AnalysisSnapshotStaleReason = "outcome" | "calibration";

export interface AnalysisSnapshotStaleness {
  readonly isStale: boolean;
  readonly reasons: readonly AnalysisSnapshotStaleReason[];
}

export function buildAnalysisSnapshotBasis(input: {
  readonly outcome: AnalysisSnapshotOutcomeBasis;
  readonly calibration: AnalysisSnapshotCalibrationBasis | CalibrationState;
}): AnalysisSnapshotBasis {
  return {
    outcome: {
      label: input.outcome.label,
      bloomLevel: input.outcome.bloomLevel,
      rationale: input.outcome.rationale,
    },
    calibration: {
      familiarity: input.calibration.familiarity ?? "",
      intendedUse: input.calibration.intendedUse ?? "",
      preferredPath: input.calibration.preferredPath ?? "",
      priorApplication: input.calibration.priorApplication ?? "",
    },
  };
}

export function getAnalysisSnapshotStaleness(
  basis: AnalysisSnapshotBasis,
  current: {
    readonly outcome: AnalysisSnapshotOutcomeBasis;
    readonly calibration: CalibrationState;
  },
): AnalysisSnapshotStaleness {
  const reasons: AnalysisSnapshotStaleReason[] = [];

  if (
    basis.outcome.label !== current.outcome.label ||
    basis.outcome.bloomLevel !== current.outcome.bloomLevel ||
    basis.outcome.rationale !== current.outcome.rationale
  ) {
    reasons.push("outcome");
  }

  if (
    basis.calibration.familiarity !== current.calibration.familiarity ||
    basis.calibration.intendedUse !== current.calibration.intendedUse ||
    basis.calibration.preferredPath !== current.calibration.preferredPath ||
    basis.calibration.priorApplication !== current.calibration.priorApplication
  ) {
    reasons.push("calibration");
  }

  return { isStale: reasons.length > 0, reasons };
}

export function formatSnapshotBasisSummary(basis: AnalysisSnapshotBasis): string {
  return `Generated for "${basis.outcome.label}" with ${basis.calibration.familiarity} familiarity, ${basis.calibration.intendedUse} intent, ${basis.calibration.preferredPath} path, and ${basis.calibration.priorApplication} prior application.`;
}
