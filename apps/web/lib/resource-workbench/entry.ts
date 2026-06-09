import type { AuthContext, LearningResourceImportRecord } from "@broadly/domain";
import type {
  LearningLibraryStore,
  LearnerOpenedOutcomeSummary,
  OpenedOutcomeStore,
} from "@broadly/db";
import { handleListOpenedOutcomes } from "@/lib/opened-outcomes/handler";

/**
 * Server-side loader for the Resource Workbench entry route. Resolves the
 * resource payload and the learner's active opened outcomes (the attach
 * targets) before the workbench shell renders, so the route no longer fetches
 * internal APIs after hydration.
 *
 * Missing resources collapse to `not-found` so we never leak the existence of
 * resources outside the caller's workspace (private-by-default per CONTEXT.md).
 */
export type LoadWorkbenchEntryResult =
  | {
      readonly ok: true;
      readonly resource: LearningResourceImportRecord;
      readonly activeOutcomes: readonly LearnerOpenedOutcomeSummary[];
    }
  | { readonly ok: false; readonly kind: "not-found" };

export async function handleLoadWorkbenchEntry(
  ctx: AuthContext,
  libraryStore: LearningLibraryStore,
  openedOutcomeStore: OpenedOutcomeStore,
  resourceId: string,
): Promise<LoadWorkbenchEntryResult> {
  const resource = await libraryStore.loadResourcePayload(ctx.workspaceId, resourceId);
  if (!resource) {
    return { ok: false, kind: "not-found" };
  }
  const { items } = await handleListOpenedOutcomes(ctx, openedOutcomeStore);
  return { ok: true, resource, activeOutcomes: items };
}

/**
 * Derive the resumed flag from a server-read route input. A learner who is
 * returning to (or re-opening) a resource is "resumed" by default; only an
 * explicit `resumed=0` from a fresh import marks it as not resumed. Reading
 * this on the server keeps the page free of a client search-param hook.
 */
export function isResumed(
  value: string | readonly string[] | null | undefined,
): boolean {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw !== "0";
}

/**
 * Route metadata for a Resource Workbench page. Uses the resource title when
 * the resource is available; otherwise a generic, learner-friendly fallback.
 */
export function buildResourceMetadata(
  resource: LearningResourceImportRecord | null,
): { title: string } {
  const title = resource?.metadata.title?.trim();
  return { title: title ? title : "Resource Workbench" };
}
