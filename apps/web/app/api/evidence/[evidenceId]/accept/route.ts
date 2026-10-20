import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, evidence } from "@/lib/db";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { progressState } from "@/lib/learning/schemas";
import { followUpResult, repairableMisconceptions, reopenProposal } from "@/lib/learning/follow-ups";
import { acceptProgress, getOpenFollowUp, getOutcome, LearningError, settleFollowUps, settleRepairs } from "@/lib/learning/service";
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
 * demonstrates get a Follow-up Challenge. A follow-up's own read settles its
 * round: a node that held up records it and earns the next round; a move back
 * to engaged is the one backward step, and only when the read proposed it and
 * the learner chose it; anything else brings the same round back later.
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
  const source = row.challengeSource ?? "plan";
  const accepted = applicableUpdates(parsed.data.updates, assessment, outcome.progress);

  const open = source === "follow-up" ? await getOpenFollowUp(learner.id, outcome.id, row.challengeId) : null;
  const reopen = open ? reopenProposal(open.nodeId, assessment) : null;
  const reopenAccepted = Boolean(reopen && parsed.data.updates.some((u) => u.nodeId === reopen.nodeId && u.to === reopen.to));
  const result = open ? followUpResult(open.nodeId, assessment, reopenAccepted) : null;
  if (open && result === "reopened" && outcome.progress[open.nodeId]?.state === "demonstrated") {
    accepted.push({ nodeId: open.nodeId, to: "engaged" });
  }

  const progress = await acceptProgress(learner.id, evidenceId, accepted, open && result === "held-up" ? { nodeId: open.nodeId, round: open.round } : undefined);
  const repairs = assessment
    ? await settleRepairs(learner.id, {
        outcomeId: outcome.id,
        evidenceId,
        challengeId: row.challengeId,
        source,
        assessment: open && result ? { ...assessment, misconceptions: repairableMisconceptions(assessment.misconceptions, open.nodeId, result) } : assessment,
      })
    : null;
  const followUps = await settleFollowUps(learner.id, {
    outcomeId: outcome.id,
    evidenceId,
    before: outcome.progress,
    accepted,
    followUp: open && result ? { row: open, result } : null,
  });
  return NextResponse.json({ progress, accepted, repairs, followUps });
});
