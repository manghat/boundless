import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLearner } from "@/lib/learner";
import { getOutcome, LearningError } from "@/lib/learning/service";
import { getUntangle } from "@/lib/learning/untangle-service";
import { AppShell } from "@/components/shell/app-shell";
import { SignInScreen } from "@/components/shell/sign-in-screen";
import { UntangleSession } from "@/components/untangle/untangle-session";
import { untangleView } from "@/lib/learning/untangle-run";
import { htmlInteractivesMode } from "@/lib/interactives/html/flag";
import { needsReadmission, whereWereWe } from "@/lib/learning/untangle";

type Params = { params: Promise<{ outcomeId: string; untangleId: string }> };

export const metadata: Metadata = { title: "Untangle" };

/** One Untangle, at its own URL: the context screen, then the lesson with the Route as a rail, then the close. */
export default async function UntanglePage({ params }: Params) {
  const { outcomeId, untangleId } = await params;
  const learner = await getLearner();
  if (!learner) return <SignInScreen />;
  const found = await Promise.all([getUntangle(learner.id, untangleId), getOutcome(learner.id, outcomeId)]).catch((err) => {
    if (err instanceof LearningError && err.status === 404) return null;
    throw err;
  });
  if (!found) notFound();
  const [row, outcome] = found;
  if (row.outcomeId !== outcome.id) notFound();
  const html = htmlInteractivesMode();

  return (
    <AppShell learner={learner} active={{ kind: "outcome", id: outcome.id }} focus>
      <UntangleSession
        initial={untangleView(row.state)}
        region={{ nodes: outcome.mapNodes, edges: outcome.mapEdges, progress: outcome.progress }}
        outcomeHref={`/o/${outcome.id}`}
        drafts={row.drafts}
        welcomeBack={needsReadmission(row.lastActivityAt, new Date()) ? whereWereWe(row.state) : null}
        htmlFrame={html.mode === "fallback" ? html.frame : null}
      />
    </AppShell>
  );
}
