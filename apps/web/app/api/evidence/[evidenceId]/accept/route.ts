import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, evidence } from "@/lib/db";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { progressState } from "@/lib/learning/schemas";
import { followUpResult } from "@/lib/learning/follow-ups";
import { acceptProgress, getOpenFollowUp, getOutcome, LearningError, settleFollowUps, settleRepairs } from "@/lib/learning/service";
import { applicableUpdates, normalizeAssessment } from "@/components/coach/assessment";

const body = z.object({
  updates: z.array(z.object({ nodeId: z.string().min(1).max(128), to: progressState })).max(32),
});

/**
 * The learner accepts some (or none) of the proposed map updates. Only updates
 * the stored assessment actually proposed, and that move a node forward, are
 * applied, whatever the client sends. An Evidence Conversation is evidence,
 * not a shortcut: it proposes engaged at most (see normalizeAssessment), and
 * Demonstrated is offered only at a Practice Session's close. Accepting the
 * read also settles Repair Activities: its suspected misconceptions become
 * repairs, and a re-check that shows its node clears the repair it came from.
 * A legacy Follow-up Challenge's read settles its round; Held Up and reopens
 * now come from practice (Held Up automatically, another pass by choice).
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
  const result = open ? followUpResult(open.nodeId, assessment, false) : null;

  const progress = await acceptProgress(learner.id, evidenceId, accepted);
  const repairs = assessment
    ? await settleRepairs(learner.id, { outcomeId: outcome.id, evidenceId, challengeId: row.challengeId, source, assessment })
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
