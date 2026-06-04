import type {
  AuthContext,
  LearningResourceImportRecord,
  OpenedLearningOutcome,
  ResourceAttachment,
} from "@broadly/domain";
import type { LearningLibraryStore, OpenedOutcomeStore } from "@broadly/db";
import { handleLoadAttachment } from "@/lib/opened-outcomes/handler";

/**
 * Server-side loader for the opened-outcome resource workbench route. Verifies
 * that the Resource Attachment belongs to the opened outcome (and that both are
 * private to the caller's workspace) before resolving the resource payload.
 *
 * Missing outcomes, missing attachments, and missing resource payloads all
 * collapse to `not-found` so private data never leaks across workspaces.
 */
export type LoadOutcomeResourceResult =
  | {
      readonly ok: true;
      readonly opened: OpenedLearningOutcome;
      readonly attachment: ResourceAttachment;
      readonly resource: LearningResourceImportRecord;
    }
  | { readonly ok: false; readonly kind: "not-found" };

export async function handleLoadOutcomeResource(
  ctx: AuthContext,
  openedStore: OpenedOutcomeStore,
  libraryStore: LearningLibraryStore,
  openedOutcomeId: string,
  resourceId: string,
): Promise<LoadOutcomeResourceResult> {
  const found = await handleLoadAttachment(ctx, openedStore, openedOutcomeId, resourceId);
  if (!found.ok) {
    return { ok: false, kind: "not-found" };
  }
  const resource = await libraryStore.loadResourcePayload(ctx.workspaceId, resourceId);
  if (!resource) {
    return { ok: false, kind: "not-found" };
  }
  return { ok: true, opened: found.opened, attachment: found.attachment, resource };
}

function outcomeLabel(opened: OpenedLearningOutcome): string {
  return opened.refinedLabel ?? opened.label;
}

/** Route metadata for the opened-outcome overview page. */
export function buildOutcomeMetadata(opened: OpenedLearningOutcome): { title: string } {
  return { title: outcomeLabel(opened) };
}

/**
 * Route metadata for the opened-outcome resource workbench page. Combines the
 * attached resource title with the outcome label when the resource is
 * available; otherwise titles the page with the outcome label alone.
 */
export function buildOutcomeResourceMetadata(
  opened: OpenedLearningOutcome,
  resource: LearningResourceImportRecord | null,
): { title: string } {
  const label = outcomeLabel(opened);
  const resourceTitle = resource?.metadata.title?.trim();
  return { title: resourceTitle ? `${resourceTitle} · ${label}` : label };
}
