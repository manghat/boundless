import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { findResponse } from "@/lib/ai/find";
import { gapFindStore, spendAiBudget, getFinderRepair, getFreshRepairFind } from "@/lib/learning/service";
import { outcomeStatement } from "@/lib/learning/outcome-statement";

export const maxDuration = 180;

/**
 * The Gap-Closing Finder for a Repair Activity with nothing attached that
 * teaches its node: the same pipeline, aimed at the idea being revised.
 * Attaching a candidate works as it does for a gap (`/api/candidates/[id]/attach`).
 *
 * A run made for the repair's current target is returned as one chunk; pass
 * `{ refresh: true }` to look again. Concurrent requests share one run.
 */
export const POST = route(async (req: Request, ctx: { params: Promise<{ repairId: string }> }) => {
  const learner = await requireLearner();
  const { repairId } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as { refresh?: boolean };
  const { outcome, gap, hash, avoid } = await getFinderRepair(learner.id, repairId);
  const outcomeId = outcome.id;

  return findResponse({
    key: `find:repair:${repairId}:${hash}`,
    refresh: Boolean(body.refresh),
    fresh: () => getFreshRepairFind(learner.id, outcomeId, repairId, hash),
    context: { outcome: outcomeStatement(outcome), calibration: outcome.calibration, gap },
    avoid,
    spend: () => spendAiBudget(learner, "find"),
    store: gapFindStore(learner.id, { outcomeId, attachmentId: null, gapId: repairId, repairId, gapTargetHash: hash }),
  });
});
