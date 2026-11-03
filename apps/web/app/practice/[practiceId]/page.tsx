import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getLearner } from "@/lib/learner";
import { LearningError } from "@/lib/learning/service";
import { getPractice } from "@/lib/learning/practice-service";
import { practiceView } from "@/lib/learning/practice";
import { AppShell } from "@/components/shell/app-shell";
import { SignInScreen } from "@/components/shell/sign-in-screen";
import { PracticeSession } from "@/components/practice/practice-session";

type Params = { params: Promise<{ practiceId: string }> };

export const metadata: Metadata = { title: "Practice" };

/** A Desk Practice Session, which crosses outcomes; an outcome's own session lives under its workspace. */
export default async function DeskPracticePage({ params }: Params) {
  const { practiceId } = await params;
  const learner = await getLearner();
  if (!learner) return <SignInScreen />;
  const row = await getPractice(learner.id, practiceId).catch((err) => {
    if (err instanceof LearningError && err.status === 404) return null;
    throw err;
  });
  if (!row) notFound();
  if (row.outcomeId) redirect(`/o/${row.outcomeId}/practice/${row.id}`);

  return (
    <AppShell learner={learner} active={{ kind: "desk" }} focus>
      <PracticeSession initial={practiceView(row.state)} outcomeHref="/" backLabel="Back to your Desk" />
    </AppShell>
  );
}
