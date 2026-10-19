import "server-only";
import type { Attachment, Outcome, Resource } from "@/lib/db";
import type { Challenge, ChallengeSource, MapNode } from "@/lib/learning/schemas";
import { getAttachment, getOutcomeWorkspace, LearningError, type AttachmentWithResource } from "@/lib/learning/service";

/**
 * Everything the coach and the evidence reader know about a challenge is loaded
 * here, server-side, from ids alone. The client only ever says *which* challenge
 * (and what was said) — never what the challenge or the map is.
 *
 * A challenge comes from a source: an attachment's Outcome Plan today, later a
 * Follow-up Challenge or a Repair Activity re-check. Each source resolves to the
 * same context; challenges not tied to a resource carry no attachment.
 */
export type ChallengeContext = {
  outcome: Outcome;
  attachment: Attachment | null;
  resource: Resource | null;
  challenge: Challenge;
  nodes: MapNode[];
};

export type ChallengeRequest = {
  outcomeId: string;
  attachmentId?: string | null;
  challengeId: string;
  source?: ChallengeSource | null;
};

type Resolver = (learnerId: string, input: ChallengeRequest) => Promise<ChallengeContext>;

const notFound = () =>
  new LearningError(
    "We couldn't find that challenge — it may belong to an earlier version of your plan. Close this and pick it again from your queue.",
    404,
  );

/** The first attachment whose plan offers this challenge. */
export function findPlanChallenge(attachments: AttachmentWithResource[], challengeId: string) {
  for (const att of attachments) {
    const challenge = att.plan?.challenges.find((c) => c.id === challengeId);
    if (challenge) {
      const { resource, ...attachment } = att;
      return { attachment, resource, challenge };
    }
  }
  return null;
}

const fromPlan: Resolver = async (learnerId, input) => {
  if (input.attachmentId) {
    const { attachment, outcome, resource } = await getAttachment(learnerId, input.attachmentId);
    if (outcome.id !== input.outcomeId) throw new LearningError("That resource isn't part of this outcome.", 404);
    const challenge = attachment.plan?.challenges.find((c) => c.id === input.challengeId);
    if (!challenge) throw notFound();
    return { outcome, attachment, resource, challenge, nodes: outcome.mapNodes };
  }

  // No attachment given (e.g. opened from the workspace queue): search the outcome's plans.
  const workspace = await getOutcomeWorkspace(learnerId, input.outcomeId);
  const found = findPlanChallenge(workspace.attachments, input.challengeId);
  if (!found) throw notFound();
  return { outcome: workspace.outcome, ...found, nodes: workspace.outcome.mapNodes };
};

/** Sources whose storage hasn't landed yet resolve to an honest "not found". */
const unavailable: Resolver = async () => {
  throw notFound();
};

const resolvers: Record<ChallengeSource, Resolver> = {
  plan: fromPlan,
  "follow-up": unavailable,
  repair: unavailable,
};

export async function loadChallengeContext(learnerId: string, input: ChallengeRequest): Promise<ChallengeContext> {
  return resolvers[input.source ?? "plan"](learnerId, input);
}
