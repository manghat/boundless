import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { findResponse } from "@/lib/ai/find";
import { gapFindStore, spendAiBudget, getFinderGap, getFreshFind } from "@/lib/learning/service";
import { outcomeStatement } from "@/lib/learning/outcome-statement";

export const maxDuration = 180;

/**
 * The Gap-Closing Finder for one Exploration Pocket (see `findResponse`).
 *
 * Gaps are addressed through the attachment whose plan raised them, since gap
 * ids are only unique within one plan.
 *
 * A run made for the gap's current target is returned as one chunk; pass
 * `{ refresh: true }` to look again, or `{ forceSearch: true }` to look again
 * with the web search even when two Known Videos passed and one closes. Concurrent requests share one run.
 */
export const POST = route(async (req: Request, ctx: { params: Promise<{ attachmentId: string; gapId: string }> }) => {
  const learner = await requireLearner();
  const { attachmentId, gapId } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as { refresh?: boolean; forceSearch?: boolean };
  const { outcome, gap, hash, avoid, known } = await getFinderGap(learner.id, attachmentId, gapId);
  const outcomeId = outcome.id;

  return findResponse({
    key: `find:${attachmentId}:${gapId}:${hash}${body.forceSearch ? ":search" : ""}`,
    refresh: Boolean(body.refresh),
    forceSearch: Boolean(body.forceSearch),
    fresh: () => getFreshFind(learner.id, outcomeId, attachmentId, gapId, hash),
    context: { outcome: outcomeStatement(outcome), calibration: outcome.calibration, gap },
    avoid,
    known,
    spend: () => spendAiBudget(learner, "find"),
    store: gapFindStore(learner.id, { outcomeId, attachmentId, gapId, gapTargetHash: hash }),
  });
});
