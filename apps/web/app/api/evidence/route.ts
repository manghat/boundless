import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db, evidence } from "@/lib/db";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { getOutcome, LearningError } from "@/lib/learning/service";

/**
 * The latest Evidence for one challenge, or null. The coach panel uses this to
 * pick a conversation back up, and to find the evidence a fresh assessment
 * was just saved as.
 */
export const GET = route(async (req: Request) => {
  const learner = await requireLearner();
  const url = new URL(req.url);
  const outcomeId = url.searchParams.get("outcomeId");
  const challengeId = url.searchParams.get("challengeId");
  if (!outcomeId || !challengeId) throw new LearningError("Missing outcome or challenge.");
  await getOutcome(learner.id, outcomeId);

  const row = await db.query.evidence.findFirst({
    where: and(eq(evidence.outcomeId, outcomeId), eq(evidence.challengeId, challengeId)),
    orderBy: desc(evidence.createdAt),
  });
  return NextResponse.json(
    {
      evidence: row?.assessment
        ? {
            id: row.id,
            challengeId: row.challengeId,
            messages: row.messages,
            assessment: row.assessment,
            acceptedAt: row.acceptedAt?.toISOString() ?? null,
            createdAt: row.createdAt.toISOString(),
          }
        : null,
    },
    { headers: { "cache-control": "no-store" } },
  );
});
