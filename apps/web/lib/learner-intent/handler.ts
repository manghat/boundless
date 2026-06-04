import type {
  AuthContext,
  OpenedLearningOutcome,
  ResourceAttachment,
} from "@broadly/domain";
import type {
  LearnerIntentCalibration,
  LearnerIntentOutcomeSnapshot,
  LearnerIntentProjectionRow,
  LearnerIntentProjectionStore,
  OpenedOutcomeStore,
} from "@broadly/db";

export interface LearnerIntentSuccess {
  ok: true;
  projection: LearnerIntentProjectionRow;
  opened?: OpenedLearningOutcome;
  attachment?: ResourceAttachment | null;
}

export type LearnerIntentResult =
  | LearnerIntentSuccess
  | { ok: false; kind: "invalid-body"; message: string };

export async function resolveOpenedOutcomeForLearnerIntent(
  ctx: AuthContext,
  openedOutcomeStore: OpenedOutcomeStore,
  projection: LearnerIntentProjectionRow,
): Promise<{
  opened: OpenedLearningOutcome;
  attachment: ResourceAttachment;
} | null> {
  if (!projection.outcome) return null;

  const opened = await openedOutcomeStore.loadBySelectedOutcomeId(
    ctx.workspaceId,
    ctx.learnerId,
    projection.outcome.outcomeId,
  );
  if (!opened) return null;

  const attachments = await openedOutcomeStore.listAttachments(
    ctx.workspaceId,
    opened.openedOutcomeId,
  );
  const attachment = attachments.find((a) => a.resourceId === projection.resourceId);
  if (!attachment) return null;

  return { opened, attachment };
}

export async function handleRecordOutcomeSelection(
  ctx: AuthContext,
  store: LearnerIntentProjectionStore,
  now: Date,
  body: unknown,
  openedOutcomeStore?: OpenedOutcomeStore,
): Promise<LearnerIntentResult> {
  if (!body || typeof body !== "object") {
    return { ok: false, kind: "invalid-body", message: "Body must be an object." };
  }
  const b = body as Record<string, unknown>;
  const resourceId = typeof b["resourceId"] === "string" ? b["resourceId"] : null;
  const outcomeId = typeof b["outcomeId"] === "string" ? b["outcomeId"] : null;
  const label = typeof b["label"] === "string" ? b["label"] : null;
  const bloomLevel = typeof b["bloomLevel"] === "string" ? b["bloomLevel"] : null;
  const rationale = typeof b["rationale"] === "string" ? b["rationale"] : null;
  const refinedLabelRaw = b["refinedLabel"];
  const refinedLabel =
    refinedLabelRaw === null || refinedLabelRaw === undefined
      ? null
      : typeof refinedLabelRaw === "string"
        ? refinedLabelRaw
        : undefined;

  if (!resourceId || !outcomeId || !label || !bloomLevel || !rationale) {
    return {
      ok: false,
      kind: "invalid-body",
      message:
        "resourceId, outcomeId, label, bloomLevel, and rationale are required strings.",
    };
  }
  if (refinedLabel === undefined) {
    return {
      ok: false,
      kind: "invalid-body",
      message: "refinedLabel must be a string or null.",
    };
  }

  const secondariesRaw = b["secondaryOutcomeIds"];
  let secondaryOutcomeIds: string[] = [];
  if (secondariesRaw !== undefined && secondariesRaw !== null) {
    if (
      !Array.isArray(secondariesRaw) ||
      !secondariesRaw.every((v) => typeof v === "string")
    ) {
      return {
        ok: false,
        kind: "invalid-body",
        message: "secondaryOutcomeIds must be an array of strings.",
      };
    }
    secondaryOutcomeIds = secondariesRaw as string[];
  }

  const outcome: LearnerIntentOutcomeSnapshot = {
    outcomeId,
    label,
    bloomLevel,
    rationale,
    refinedLabel,
  };
  const projection = await store.recordOutcomeSelection(
    ctx,
    resourceId,
    outcome,
    secondaryOutcomeIds,
    now,
  );

  const success: LearnerIntentSuccess = { ok: true, projection };

  if (openedOutcomeStore) {
    const { opened, attachment } = await openedOutcomeStore.openOrResume(
      ctx,
      {
        snapshot: {
          selectedOutcomeId: outcomeId,
          label,
          bloomLevel,
          rationale,
          refinedLabel,
        },
        startingResourceId: resourceId,
      },
      now,
    );
    success.opened = opened;
    success.attachment = attachment;
  }

  return success;
}

export async function handleRecordCalibration(
  ctx: AuthContext,
  store: LearnerIntentProjectionStore,
  now: Date,
  body: unknown,
): Promise<LearnerIntentResult> {
  if (!body || typeof body !== "object") {
    return { ok: false, kind: "invalid-body", message: "Body must be an object." };
  }
  const b = body as Record<string, unknown>;
  const resourceId = typeof b["resourceId"] === "string" ? b["resourceId"] : null;
  const familiarity = typeof b["familiarity"] === "string" ? b["familiarity"] : null;
  const intendedUse = typeof b["intendedUse"] === "string" ? b["intendedUse"] : null;
  const preferredPath = typeof b["preferredPath"] === "string" ? b["preferredPath"] : null;
  const priorApplication =
    typeof b["priorApplication"] === "string" ? b["priorApplication"] : null;

  if (
    !resourceId ||
    !familiarity ||
    !intendedUse ||
    !preferredPath ||
    !priorApplication
  ) {
    return {
      ok: false,
      kind: "invalid-body",
      message:
        "resourceId and all four calibration fields (familiarity, intendedUse, preferredPath, priorApplication) are required.",
    };
  }

  const calibration: LearnerIntentCalibration = {
    familiarity,
    intendedUse,
    preferredPath,
    priorApplication,
  };
  const projection = await store.recordCalibration(ctx, resourceId, calibration, now);
  return { ok: true, projection };
}
