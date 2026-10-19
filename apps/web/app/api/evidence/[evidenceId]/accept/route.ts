import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, evidence } from "@/lib/db";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { progressState } from "@/lib/learning/schemas";
import { acceptProgress, getOutcome, LearningError, settleFollowUps, settleRepairs } from "@/lib/learning/service";
import { applicableUpdates, normalizeAssessment } from "@/components/coach/assessment";

const body = z.object({
  updates: z.array(z.object({ nodeId: z.string().min(1).max(128), to: progressState })).max(32),
});

/**
 * The learner accepts some (or none) of the proposed map updates. Only updates
 * the stored assessment actually proposed — and that move a node forward —
 * are applied, whatever the client sends. Accepting the read also settles
 * Repair Activities: its suspected misconceptions become repairs, and a
 * re-check that shows its node clears the repair it came from. Nodes it newly
 * demonstrates get a Follow-up Challenge, and finishing a follow-up's
 * conversation schedules the next round.
 */
export const POST = route(async (req: Request, ctx: { params: Promise<{ evidenceId: string }> }) => {
  const learner = await requireLearner();
  const { evidenceId } = await ctx.params;
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new LearningError("I couldn't tell which updates you meant. Try again.");

  const row = await db.query.evidence.findFirst({ where: eq(evidence.id, evidenceId) });
  if (!row) throw new LearningError("We couldn't find that read.", 404);
  const outcome = await getOutcome(learner.id, row.outcomeId); // also proves it's theirs
  if (row.acceptedAt) throw new LearningError("You've already decided on this one.", 409);

  const assessment = row.assessment ? normalizeAssessment(row.assessment, new Set(outcome.mapNodes.map((n) => n.id))) : undefined;
  const accepted = applicableUpdates(parsed.data.updates, assessment, outcome.progress);
  const progress = await acceptProgress(learner.id, evidenceId, accepted);
  const repairs = assessment
    ? await settleRepairs(learner.id, {
        outcomeId: outcome.id,
        evidenceId,
        challengeId: row.challengeId,
        source: row.challengeSource ?? "plan",
        assessment,
      })
    : null;
  const followUps = await settleFollowUps(learner.id, {
    outcomeId: outcome.id,
    evidenceId,
    challengeId: row.challengeId,
    source: row.challengeSource ?? "plan",
    before: outcome.progress,
    accepted,
  });
  return NextResponse.json({ progress, accepted, repairs, followUps });
});
