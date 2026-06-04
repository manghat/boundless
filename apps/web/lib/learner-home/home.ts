import type { AuthContext } from "@broadly/domain";
import type {
  LearningLibraryStore,
  LearnerOpenedOutcomeSummary,
  OpenedOutcomeStore,
  OutcomeCandidateProjectionStatus,
  OutcomeCandidateProjectionStore,
} from "@broadly/db";
import { handleListOpenedOutcomes } from "@/lib/opened-outcomes/handler";

export type RecentLibraryItem = {
  readonly resourceId: string;
  readonly title: string;
  readonly url: string;
  readonly channelName: string;
  readonly transcriptAvailable: boolean;
  readonly importedAt: string;
  readonly updatedAt: string;
  readonly outcomeStatus: OutcomeCandidateProjectionStatus | null;
};

export type LearnerHomeData = {
  readonly activeOutcomes: readonly LearnerOpenedOutcomeSummary[];
  readonly recentResources: readonly RecentLibraryItem[];
};

/**
 * Server loader for Learner Home. Resolves the learner's active opened outcomes
 * and recent library in the initial route payload so the home surface never
 * flashes an empty/default state while data loads after hydration.
 *
 * Recent-library outcome-candidate status is loaded through a single batch
 * query rather than one projection read per resource (no N+1).
 */
export async function handleLoadLearnerHome(
  ctx: AuthContext,
  libraryStore: LearningLibraryStore,
  openedOutcomeStore: OpenedOutcomeStore,
  candidateStore: OutcomeCandidateProjectionStore,
): Promise<LearnerHomeData> {
  const [{ items: activeOutcomes }, entries] = await Promise.all([
    handleListOpenedOutcomes(ctx, openedOutcomeStore),
    libraryStore.listByWorkspace(ctx.workspaceId),
  ]);

  const statuses = await candidateStore.loadStatusesByResourceIds(
    ctx.workspaceId,
    entries.map((entry) => entry.resourceId),
  );

  const recentResources: RecentLibraryItem[] = entries.map((entry) => ({
    resourceId: entry.resourceId,
    title: entry.title,
    url: entry.url,
    channelName: entry.channelName,
    transcriptAvailable: entry.transcriptAvailable,
    importedAt: entry.importedAt,
    updatedAt: entry.updatedAt,
    outcomeStatus: statuses.get(entry.resourceId) ?? null,
  }));

  return { activeOutcomes, recentResources };
}
