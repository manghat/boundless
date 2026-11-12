import { NextResponse } from "next/server";
import { z } from "zod";
import { checkVideo } from "@/lib/ai/find";
import { tutor } from "@/lib/ai/tutor";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { callRecordFromEnd } from "@/lib/learning/cost";
import { MAX_CHECK_SECONDS, routeCandidate, UNCHECKED_HEADLINE, type RouteFocus } from "@/lib/learning/finder";
import { outcomeStatement } from "@/lib/learning/outcome-statement";
import { attachCandidate, getGoDeeperCandidate, getOutcome, goDeeperTarget, LearningError, spendAiBudget, storeGoDeeperCandidate } from "@/lib/learning/service";
import { currentRoute } from "@/lib/learning/untangle";
import { getUntangle } from "@/lib/learning/untangle-service";
import { canonicalYouTubeUrl, fetchYouTubeMeta, parseYouTubeId } from "@/lib/learning/youtube";
import { newId } from "@/lib/id";

/** 180 s: the candidate check watches the video, as the finder's does. */
export const maxDuration = 180;

const body = z.object({ stopKey: z.string().min(1) });

/**
 * Add to this outcome, on a stop's go-deeper video. The usual candidate check
 * runs (metered as a find) and makes a Resource Candidate of origin `route`
 * with the stop as its Attachment Focus. If it helps, it's attached, which
 * starts the video flow. If not, the answer says so and the learner may still
 * add it, through `/api/candidates/[id]/attach`. A second tap never checks again.
 */
export const POST = route(async (req: Request, ctx: { params: Promise<{ untangleId: string }> }) => {
  const learner = await requireLearner();
  const { untangleId } = await ctx.params;
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new LearningError("That isn't a stop on this Route.", 400);
  const { state } = await getUntangle(learner.id, untangleId);
  const stop = currentRoute(state).find((s) => s.key === parsed.data.stopKey);
  const videoId = stop?.goDeeper ? parseYouTubeId(stop.goDeeper.url) : null;
  if (!stop || !videoId) throw new LearningError("That stop has no video to add.", 404);

  const target = goDeeperTarget(untangleId, stop.key);
  const made = await getGoDeeperCandidate(state.outcomeId, target);
  const candidate = made?.candidate ?? (await checkGoDeeper());
  if (made?.status === "attached" || candidate.verdict !== "no") {
    const attachment = await attachCandidate(learner.id, candidate.id);
    return NextResponse.json({ added: true, attachment: { id: attachment.id } });
  }
  return NextResponse.json({ added: false, candidateId: candidate.id, headline: candidate.headline, checked: candidate.headline !== UNCHECKED_HEADLINE });

  async function checkGoDeeper() {
    const meta = await fetchYouTubeMeta(videoId!).catch(() => null);
    if (!meta) throw new LearningError("That video isn't there any more.", 404);
    const video = { provider: "youtube" as const, externalId: videoId!, url: canonicalYouTubeUrl(videoId!), ...meta };
    const focus: RouteFocus = { title: stop!.label, closureTarget: stop!.definition, nodeId: stop!.key };
    const tooLong = (meta.durationSeconds ?? 0) > MAX_CHECK_SECONDS;
    const meter = tooLong ? null : await spendAiBudget(learner, "find");
    const outcome = await getOutcome(learner.id, state.outcomeId);
    const check = meter
      ? await checkVideo(
          video,
          {
            outcome: outcomeStatement(outcome),
            calibration: outcome.calibration,
            gap: { title: stop!.label, description: stop!.why, closureTarget: stop!.definition, resourceCriteria: `A clear explanation of ${stop!.label} that takes it further.` },
          },
          (e) => void meter(callRecordFromEnd(e)),
        )
      : null;
    const candidate = routeCandidate(newId("cand"), video, check, focus);
    await storeGoDeeperCandidate(state.outcomeId, target, candidate, tutor().modelId("find"));
    return candidate;
  }
});
