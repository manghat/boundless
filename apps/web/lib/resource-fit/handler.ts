import type { AuthContext } from "@broadly/domain";
import {
  ResourceFitProjectionStatus,
  type ResourceFitProjectionStore,
} from "@broadly/db";
import type { CalibrationState } from "@/lib/calibration";
import { isCalibrationComplete } from "@/lib/calibration";
import { buildAnalysisSnapshotBasis, type AnalysisSnapshotBasis } from "@/lib/analysis-snapshot";
import { deriveOutcomeId } from "./outcome-id";

const BLOOM_LEVELS = new Set([
  "remember",
  "understand",
  "apply",
  "analyze",
  "evaluate",
  "create",
]);

export interface ResourceFitRequestBody {
  readonly resourceId: string;
  readonly outcome: {
    readonly label: string;
    readonly bloomLevel: string;
    readonly rationale: string;
  };
  readonly calibration: CalibrationState;
}

export type ResourceFitRequestResult =
  | {
      readonly ok: true;
      readonly status: "pending" | "computed" | "failed";
      readonly outcomeId: string;
      readonly projectionVersion: number;
      readonly cacheHit: boolean;
    }
  | {
      readonly ok: false;
      readonly kind:
        | "invalid-body"
        | "invalid-outcome"
        | "invalid-calibration"
        | "invalid-resource";
      readonly message: string;
    };

export async function handleRequestResourceFit(
  ctx: AuthContext,
  store: ResourceFitProjectionStore,
  now: Date,
  body: ResourceFitRequestBody,
): Promise<ResourceFitRequestResult> {
  if (!body.resourceId || typeof body.resourceId !== "string") {
    return { ok: false, kind: "invalid-resource", message: "resourceId is required" };
  }

  if (
    !body.outcome ||
    typeof body.outcome.label !== "string" ||
    body.outcome.label.trim().length === 0 ||
    typeof body.outcome.bloomLevel !== "string" ||
    !BLOOM_LEVELS.has(body.outcome.bloomLevel) ||
    typeof body.outcome.rationale !== "string"
  ) {
    return {
      ok: false,
      kind: "invalid-outcome",
      message:
        "outcome must include a non-empty label, a known Bloom level, and a rationale",
    };
  }

  if (!isCalibrationComplete(body.calibration)) {
    return {
      ok: false,
      kind: "invalid-calibration",
      message: "all four calibration prompts must be answered before requesting fit",
    };
  }

  const outcomeId = deriveOutcomeId(body.outcome.label, body.outcome.bloomLevel);

  const existing = await store.loadByKey(ctx.workspaceId, body.resourceId, outcomeId);
  if (
    existing &&
    existing.status === ResourceFitProjectionStatus.Computed &&
    calibrationsMatch(existing.calibrationSnapshot, body.calibration)
  ) {
    return {
      ok: true,
      status: existing.status,
      outcomeId,
      projectionVersion: existing.projectionVersion,
      cacheHit: true,
    };
  }

  const envelope = await store.requestComputation(
    ctx,
    body.resourceId,
    outcomeId,
    {
      label: body.outcome.label,
      bloomLevel: body.outcome.bloomLevel,
      rationale: body.outcome.rationale,
    },
    {
      familiarity: body.calibration.familiarity!,
      intendedUse: body.calibration.intendedUse!,
      preferredPath: body.calibration.preferredPath!,
      priorApplication: body.calibration.priorApplication!,
    },
    now,
  );

  return {
    ok: true,
    status: envelope.projection.status,
    outcomeId,
    projectionVersion: envelope.projection.projectionVersion,
    cacheHit: false,
  };
}

export type ResourceFitReadResult =
  | { readonly ok: true; readonly status: "missing" }
  | {
      readonly ok: true;
      readonly status: "pending" | "computed" | "failed";
      readonly outcomeId: string;
      readonly isFallbackStale: boolean;
      readonly projectionVersion: number;
      readonly outcome: {
        readonly label: string;
        readonly bloomLevel: string;
        readonly rationale: string;
      };
      readonly calibrationSnapshot: Record<string, string>;
      readonly analysisSnapshot: {
        readonly basis: AnalysisSnapshotBasis;
      };
      readonly fitOutput: Record<string, unknown> | null;
      readonly failureMessage: string | null;
      readonly computedAt: string | null;
      readonly updatedAt: string;
    };

export interface ResourceFitReadOptions {
  readonly allowStaleFallback?: boolean;
}

export async function readResourceFitProjection(
  store: ResourceFitProjectionStore,
  workspaceId: string,
  resourceId: string,
  outcomeId: string,
  options: ResourceFitReadOptions = {},
): Promise<ResourceFitReadResult> {
  let row = await store.loadByKey(workspaceId, resourceId, outcomeId);
  let isFallbackStale = false;
  if (!row && options.allowStaleFallback === true) {
    row = await store.loadLatestByResource(workspaceId, resourceId);
    isFallbackStale = row !== null;
  }
  if (!row) {
    return { ok: true, status: "missing" };
  }
  const calibrationSnapshot = row.calibrationSnapshot as unknown as Record<string, string>;
  return {
    ok: true,
    status: row.status,
    outcomeId: row.outcomeId,
    isFallbackStale,
    projectionVersion: row.projectionVersion,
    outcome: row.outcome,
    calibrationSnapshot,
    analysisSnapshot: {
      basis: buildAnalysisSnapshotBasis({
        outcome: row.outcome,
        calibration: row.calibrationSnapshot,
      }),
    },
    fitOutput: row.fitOutput,
    failureMessage: row.failureMessage,
    computedAt: row.computedAt,
    updatedAt: row.updatedAt,
  };
}

function calibrationsMatch(
  snapshot: { familiarity: string; intendedUse: string; preferredPath: string; priorApplication: string },
  current: CalibrationState,
): boolean {
  return (
    snapshot.familiarity === current.familiarity &&
    snapshot.intendedUse === current.intendedUse &&
    snapshot.preferredPath === current.preferredPath &&
    snapshot.priorApplication === current.priorApplication
  );
}
