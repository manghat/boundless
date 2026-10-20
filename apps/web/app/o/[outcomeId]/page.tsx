import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getLearner } from "@/lib/learner";
import { getOutcomeWorkspace, LearningError, listGapFinds } from "@/lib/learning/service";
import { AppShell } from "@/components/shell/app-shell";
import { GuestGate } from "@/components/shell/guest-gate";
import { Workspace } from "@/components/workspace/workspace";
import { toWorkspaceData } from "@/components/workspace/view-model";

type Params = { params: Promise<{ outcomeId: string }> };

/** One load per request, shared by the page and its metadata. */
const load = cache(async (outcomeId: string) => {
  const learner = await getLearner();
  if (!learner) return { learner: null, data: null };
  try {
    const [ws, finds] = await Promise.all([getOutcomeWorkspace(learner.id, outcomeId), listGapFinds(learner.id, outcomeId)]);
    return { learner, data: toWorkspaceData(ws, finds) };
  } catch (err) {
    if (err instanceof LearningError && err.status === 404) return { learner, data: null };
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

export default async function OutcomePage({ params }: Params) {
  const { outcomeId } = await params;
  const { learner, data } = await load(outcomeId);
  if (!learner) return <GuestGate />;
  if (!data) notFound();

  return (
    <AppShell
      learner={learner}
      active={{ kind: "outcome", id: data.outcome.id }}
      bar={
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[0.8125rem] text-ink-faint">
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
      <Workspace data={data} />
    </AppShell>
  );
}
