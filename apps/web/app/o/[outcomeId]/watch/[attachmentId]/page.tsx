import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getLearner } from "@/lib/learner";
import { getAttachment, getEngagedOffer, LearningError } from "@/lib/learning/service";
import { getOutcomeUntangle } from "@/lib/learning/untangle-service";
import { gapKey } from "@/lib/learning/focus";
import { gapUntangles, untangleGap } from "@/lib/learning/gap-untangle";
import { resolveStart } from "@/components/study/model";
import { GuestGate } from "@/components/shell/guest-gate";
import { StudyView, type StudyData } from "@/components/study/study-view";

export const metadata: Metadata = { title: "Watching" };

export default async function StudyPage({
  params,
  searchParams,
}: {
  params: Promise<{ outcomeId: string; attachmentId: string }>;
  searchParams: Promise<{ t?: string | string[] }>;
}) {
  const learner = await getLearner();
  if (!learner) return <GuestGate />;

  const { outcomeId, attachmentId } = await params;
  const { t } = await searchParams;

  let found: Awaited<ReturnType<typeof getAttachment>>;
  try {
    found = await getAttachment(learner.id, attachmentId);
  } catch (err) {
    if (err instanceof LearningError && err.status === 404) notFound();
    throw err;
  }
  const { attachment, outcome, resource } = found;

  // A watch link under the wrong outcome still leads somewhere sensible.
  if (outcome.id !== outcomeId) redirect(`/o/${outcome.id}/watch/${attachmentId}`);

  // No plan yet means nothing to follow along with: the workspace streams it in.
  const understanding = resource.understanding;
  if (!attachment.plan || !understanding || !understanding.segments.length) redirect(`/o/${outcome.id}`);

  const [engagedOffer, untangle] = await Promise.all([getEngagedOffer(learner.id, outcome.id), getOutcomeUntangle(learner.id, outcome.id)]);
  const gaps = attachment.plan.gaps.flatMap((g) => {
    const ug = untangleGap({ ...g, key: gapKey(attachment.id, g.id), attachmentId: attachment.id }, { segments: understanding.segments, edges: outcome.mapEdges });
    return ug ? [ug] : [];
  });

  const duration = resource.durationSeconds ?? understanding.segments[understanding.segments.length - 1]!.end;
  const linkT = Number.parseFloat(Array.isArray(t) ? (t[0] ?? "") : (t ?? ""));
  const start = resolveStart({
    linkT: Number.isFinite(linkT) ? linkT : null,
    lastPositionSeconds: attachment.lastPositionSeconds,
    duration,
  });

  const data: StudyData = {
    learner,
    outcome: {
      id: outcome.id,
      label: outcome.label,
      nodes: outcome.mapNodes,
      edges: outcome.mapEdges,
      progress: outcome.progress,
    },
    attachment: {
      id: attachment.id,
      plan: attachment.plan,
      coverage: attachment.coverage,
      planStale: attachment.planForLabel !== null && attachment.planForLabel !== outcome.label,
      focus: attachment.focus?.window ?? null,
    },
    resource: {
      id: resource.id,
      title: resource.title,
      author: resource.author,
      url: resource.url,
      externalId: resource.externalId,
      thumbnailUrl: resource.thumbnailUrl,
      durationSeconds: resource.durationSeconds,
      segments: understanding.segments,
      concepts: understanding.concepts,
    },
    engagedOffer,
    // Practice needs an account.
    canPractise: !learner.isGuest,
    gaps: { all: gaps, untangles: gapUntangles(untangle?.state ?? null), hasUntangle: Boolean(untangle) },
    start: { at: start.startAt, source: start.source },
  };

  return <StudyView data={data} />;
}
