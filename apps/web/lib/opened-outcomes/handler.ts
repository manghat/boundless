import type {
  AuthContext,
  OpenedLearningOutcome,
  ResourceAttachment,
} from "@broadly/domain";
import type {
  LearnerOpenedOutcomeSummary,
  OpenedOutcomeStore,
} from "@broadly/db";

export type OpenedOutcomeLookupResult =
  | {
      ok: true;
      opened: OpenedLearningOutcome;
      attachments: readonly ResourceAttachment[];
    }
  | { ok: false; kind: "not-found" };

export async function handleLoadOpenedOutcome(
  ctx: AuthContext,
  store: OpenedOutcomeStore,
  openedOutcomeId: string,
): Promise<OpenedOutcomeLookupResult> {
  const opened = await store.loadById(ctx.workspaceId, openedOutcomeId);
  // Workspace mismatch and learner mismatch both collapse to "not-found" so
  // we don't leak the existence of outcomes outside the caller's
  // AuthContext. Private-by-default per CONTEXT.md.
  if (!opened || opened.learnerId !== ctx.learnerId) {
    return { ok: false, kind: "not-found" };
  }
  const attachments = await store.listAttachments(ctx.workspaceId, openedOutcomeId);
  return { ok: true, opened, attachments };
}

export type AttachmentLookupResult =
  | {
      ok: true;
      opened: OpenedLearningOutcome;
      attachment: ResourceAttachment;
    }
  | { ok: false; kind: "not-found" };

export async function handleLoadAttachment(
  ctx: AuthContext,
  store: OpenedOutcomeStore,
  openedOutcomeId: string,
  resourceId: string,
): Promise<AttachmentLookupResult> {
  const found = await handleLoadOpenedOutcome(ctx, store, openedOutcomeId);
  if (!found.ok) return found;
  const attachment = found.attachments.find((a) => a.resourceId === resourceId);
  if (!attachment) return { ok: false, kind: "not-found" };
  return { ok: true, opened: found.opened, attachment };
}

export type ListOpenedOutcomesResult = {
  ok: true;
  items: readonly LearnerOpenedOutcomeSummary[];
};

export async function handleListOpenedOutcomes(
  ctx: AuthContext,
  store: OpenedOutcomeStore,
): Promise<ListOpenedOutcomesResult> {
  const items = await store.listForLearner(ctx.workspaceId, ctx.learnerId);
  return { ok: true, items };
}

export type AttachResourceHandlerResult =
  | {
      ok: true;
      opened: OpenedLearningOutcome;
      attachment: ResourceAttachment;
      created: boolean;
    }
  | { ok: false; kind: "not-found" | "invalid-body"; message?: string };

export async function handleAttachResource(
  ctx: AuthContext,
  store: OpenedOutcomeStore,
  now: Date,
  openedOutcomeId: string,
  body: unknown,
): Promise<AttachResourceHandlerResult> {
  if (!body || typeof body !== "object") {
    return { ok: false, kind: "invalid-body", message: "Body must be an object." };
  }
  const resourceId =
    typeof (body as Record<string, unknown>)["resourceId"] === "string"
      ? ((body as Record<string, unknown>)["resourceId"] as string)
      : null;
  if (!resourceId) {
    return {
      ok: false,
      kind: "invalid-body",
      message: "resourceId is required.",
    };
  }
  const result = await store.attachResource(ctx, openedOutcomeId, resourceId, now);
  if (!result) return { ok: false, kind: "not-found" };
  // After attach, return the opened outcome too so the client can route.
  const opened = await store.loadById(ctx.workspaceId, openedOutcomeId);
  if (!opened) return { ok: false, kind: "not-found" };
  return {
    ok: true,
    opened,
    attachment: result.attachment,
    created: result.created,
  };
}
