import "server-only";
import { getAttachment, getOutcomeWorkspace, LearningError } from "@/lib/learning/service";

/**
 * Everything the coach and the evidence reader know about a challenge is loaded
 * here, server-side, from ids alone. The client only ever says *which* challenge
 * (and what was said) — never what the challenge or the map is.
 */
export async function loadChallengeContext(
  learnerId: string,
  input: { outcomeId: string; attachmentId?: string | null; challengeId: string },
) {
  const notFound = new LearningError(
    "We couldn't find that challenge — it may belong to an earlier version of your plan. Close this and pick it again from your queue.",
    404,
  );

  if (input.attachmentId) {
    const { attachment, outcome, resource } = await getAttachment(learnerId, input.attachmentId);
    if (outcome.id !== input.outcomeId) throw new LearningError("That resource isn't part of this outcome.", 404);
    const challenge = attachment.plan?.challenges.find((c) => c.id === input.challengeId);
    if (!challenge) throw notFound;
    return { outcome, attachment, resource, challenge, nodes: outcome.mapNodes };
  }

  // No attachment given (e.g. opened from the workspace queue): search the outcome's plans.
  const workspace = await getOutcomeWorkspace(learnerId, input.outcomeId);
  for (const att of workspace.attachments) {
    const challenge = att.plan?.challenges.find((c) => c.id === input.challengeId);
    if (challenge) {
      const { resource, ...attachment } = att;
      return { outcome: workspace.outcome, attachment, resource, challenge, nodes: workspace.outcome.mapNodes };
    }
  }
  throw notFound;
}
