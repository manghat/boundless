import "server-only";
import type { Attachment, Resource } from "@/lib/db";
import { followUpGuidance, recheckChallenge, recheckGuidance } from "@/lib/ai/prompts";
import { teachingSegment, teachingSourcesOf } from "@/lib/learning/repairs";
import type { Challenge, ChallengeSource, MapNode } from "@/lib/learning/schemas";
import { getAttachment, getFollowUp, getOutcomeWorkspace, getRepair, LearningError, type AttachmentWithResource, type RegionalOutcome } from "@/lib/learning/service";

/**
 * Everything the coach and the evidence reader know about a challenge is loaded
 * here, server-side, from ids alone. The client only ever says *which* challenge
 * (and what was said) — never what the challenge or the map is.
 *
 * A challenge comes from a source: an attachment's Outcome Plan, a Follow-up
 * Challenge, or a Repair Activity re-check. Each source resolves to the
 * same context; challenges not tied to a resource carry no attachment.
 */
export type ChallengeContext = {
  outcome: RegionalOutcome;
  attachment: Attachment | null;
  resource: Resource | null;
  challenge: Challenge;
  nodes: MapNode[];
  /** Private guidance for the coach and the evidence reader (e.g. what a re-check is probing). */
  guidance?: string | null;
  /** A Follow-up Challenge's node, which the evidence reader reads as held up or not. */
  followUp?: { nodeId: string; label: string } | null;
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

/** A Repair Activity's re-check: the challenge id is the repair id. */
const fromRepair: Resolver = async (learnerId, input) => {
  const { repair } = await getRepair(learnerId, input.challengeId).catch((err) => {
    throw err instanceof LearningError && err.status === 404 ? notFound() : err;
  });
  if (repair.outcomeId !== input.outcomeId) throw notFound();
  const workspace = await getOutcomeWorkspace(learnerId, input.outcomeId);
  const nodes = workspace.outcome.mapNodes;
  const node = repair.nodeId ? (nodes.find((n) => n.id === repair.nodeId) ?? null) : null;
  // The coach gets the resource that best teaches the idea, when there is one.
  const teaching = teachingSegment(repair.nodeId, teachingSourcesOf(workspace.attachments));
  const att = teaching ? workspace.attachments.find((a) => a.id === teaching.attachmentId) : undefined;
  const base = { outcome: workspace.outcome, challenge: recheckChallenge(repair, node), nodes, guidance: recheckGuidance(repair.belief) };
  if (!att) return { ...base, attachment: null, resource: null };
  const { resource, ...attachment } = att;
  return { ...base, attachment, resource };
};

/**
 * A Follow-up Challenge: the challenge id is the follow-up id, and the
 * challenge is the transfer challenge generated when the learner opened it.
 * It's a new situation, so it carries no resource.
 */
const fromFollowUp: Resolver = async (learnerId, input) => {
  const { followUp, outcome } = await getFollowUp(learnerId, input.challengeId).catch((err) => {
    throw err instanceof LearningError && err.status === 404 ? notFound() : err;
  });
  if (followUp.outcomeId !== input.outcomeId || !followUp.challenge) throw notFound();
  const node = outcome.mapNodes.find((n) => n.id === followUp.nodeId);
  return {
    outcome,
    attachment: null,
    resource: null,
    challenge: followUp.challenge,
    nodes: outcome.mapNodes,
    guidance: followUpGuidance(node?.label ?? "this idea"),
    followUp: { nodeId: followUp.nodeId, label: node?.label ?? "this idea" },
  };
};

const resolvers: Record<ChallengeSource, Resolver> = {
  plan: fromPlan,
  "follow-up": fromFollowUp,
  repair: fromRepair,
};

export async function loadChallengeContext(learnerId: string, input: ChallengeRequest): Promise<ChallengeContext> {
  return resolvers[input.source ?? "plan"](learnerId, input);
}
