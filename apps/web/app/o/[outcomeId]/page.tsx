import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getLearner } from "@/lib/learner";
import { scheduleCheckpoint } from "@/lib/learning/checkpoint-schedule";
import { getFollowUp, getOutcomeWorkspace, LearningError, listGapFinds, listRepairFinds } from "@/lib/learning/service";
import { getOpenPractice, listPracticeChoices } from "@/lib/learning/practice-service";
import { getOutcomeUntangle } from "@/lib/learning/untangle-service";
import { PracticeCard, type PracticeChoice } from "@/components/practice/practice-card";
import { FirstMoveCard } from "@/components/untangle/first-move";
import { firstMoveCard, untangleContinue } from "@/components/untangle/view-model";
import { gapUntangles } from "@/lib/learning/gap-untangle";
import { AppShell } from "@/components/shell/app-shell";
import { GuestGate } from "@/components/shell/guest-gate";
import { Workspace } from "@/components/workspace/workspace";
import { toWorkspaceData } from "@/components/workspace/view-model";

type Params = { params: Promise<{ outcomeId: string }>; searchParams: Promise<{ followUp?: string | string[] }> };

/** Practice from the workspace: an open session to carry on, or the concepts with met Facts. No guest mode for practice. */
async function practiceEntry(learner: { id: string; isGuest: boolean }, outcomeId: string): Promise<{ choices: PracticeChoice[]; openHref: string | null } | null> {
  if (learner.isGuest) return null;
  const open = await getOpenPractice(learner.id, outcomeId);
  if (open) return { choices: [], openHref: `/o/${outcomeId}/practice/${open.id}` };
  return { choices: await listPracticeChoices(learner.id, outcomeId), openHref: null };
}

/** One load per request, shared by the page and its metadata. */
const load = cache(async (outcomeId: string) => {
  const learner = await getLearner();
  if (!learner) return { learner: null, data: null, firstMove: null, untangle: null, practice: null, gapUntangles: {}, hasUntangle: false };
  try {
    const [ws, finds, repairFinds, untangle, practice] = await Promise.all([
      getOutcomeWorkspace(learner.id, outcomeId),
      listGapFinds(learner.id, outcomeId),
      listRepairFinds(learner.id, outcomeId),
      getOutcomeUntangle(learner.id, outcomeId),
      practiceEntry(learner, outcomeId),
    ]);
    const firstMove = firstMoveCard({ outcomeId, calibration: ws.outcome.calibration, goalFirst: ws.attachments.length === 0 }, untangle?.state ?? null);
    return {
      learner,
      data: toWorkspaceData(ws, finds, repairFinds),
      firstMove,
      untangle: untangle ? untangleContinue(untangle.state) : null,
      practice,
      gapUntangles: gapUntangles(untangle?.state ?? null),
      hasUntangle: Boolean(untangle),
    };
  } catch (err) {
    if (err instanceof LearningError && err.status === 404) return { learner, data: null, firstMove: null, untangle: null, practice: null, gapUntangles: {}, hasUntangle: false };
    throw err;
  }
});

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { outcomeId } = await params;
  const { data } = await load(outcomeId);
  if (!data) return { title: "Outcome workspace" };
  const label = data.outcome.label;
  return { title: label.length > 64 ? `${label.slice(0, 61)}…` : label };
}

/** A Follow-up Challenge opened from the Desk, if it's this outcome's and still to do. */
async function openingFollowUp(learnerId: string, outcomeId: string, raw: string | string[] | undefined) {
  const id = typeof raw === "string" ? raw : null;
  if (!id) return null;
  const found = await getFollowUp(learnerId, id).catch((err) => {
    if (err instanceof LearningError && err.status === 404) return null;
    throw err;
  });
  if (!found || found.followUp.outcomeId !== outcomeId || found.followUp.status !== "scheduled") return null;
  const node = found.outcome.mapNodes.find((n) => n.id === found.followUp.nodeId);
  return node ? { id, nodeId: node.id, nodeLabel: node.label } : null;
}

export default async function OutcomePage({ params, searchParams }: Params) {
  const { outcomeId } = await params;
  const { learner, data, firstMove, untangle, practice, gapUntangles: gapLinks, hasUntangle } = await load(outcomeId);
  if (!learner) return <GuestGate />;
  if (!data) notFound();
  // Map housekeeping on the learner's visit, after the page is sent.
  scheduleCheckpoint(learner.id);
  const followUp = await openingFollowUp(learner.id, outcomeId, (await searchParams).followUp);

  return (
    <AppShell
      learner={learner}
      active={{ kind: "outcome", id: data.outcome.id }}
      bar={
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-ui text-ink-faint">
          <Link href="/" className="inline-flex shrink-0 items-center gap-1 rounded-md transition-colors hover:text-ink">
            <ChevronLeft className="size-3.5 lg:hidden" aria-hidden />
            Desk
          </Link>
          <span aria-hidden className="hidden sm:inline">
            /
          </span>
          <span className="hidden min-w-0 truncate text-ink-soft sm:inline" aria-current="page">
            {data.outcome.label}
          </span>
        </nav>
      }
    >
      {firstMove && <FirstMoveCard outcomeId={data.outcome.id} card={firstMove} isGuest={learner.isGuest} />}
      {practice && <PracticeCard outcomeId={data.outcome.id} choices={practice.choices} openHref={practice.openHref} />}
      <Workspace data={data} followUp={followUp} untangle={untangle} gapUntangles={gapLinks} hasUntangle={hasUntangle} />
    </AppShell>
  );
}
