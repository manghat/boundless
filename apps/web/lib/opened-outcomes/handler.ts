import type {
  AuthContext,
  OpenedLearningOutcome,
  ResourceAttachment,
} from "@broadly/domain";
import type { OpenedOutcomeStore } from "@broadly/db";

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
