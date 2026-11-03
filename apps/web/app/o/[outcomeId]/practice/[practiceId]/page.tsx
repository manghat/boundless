import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLearner } from "@/lib/learner";
import { LearningError } from "@/lib/learning/service";
import { getPractice } from "@/lib/learning/practice-service";
import { practiceView } from "@/lib/learning/practice";
import { AppShell } from "@/components/shell/app-shell";
import { SignInScreen } from "@/components/shell/sign-in-screen";
import { PracticeSession } from "@/components/practice/practice-session";

type Params = { params: Promise<{ outcomeId: string; practiceId: string }> };

export const metadata: Metadata = { title: "Practice" };

/** One Practice Session, at its own URL: the stack of problems, then the close. */
export default async function PracticePage({ params }: Params) {
  const { outcomeId, practiceId } = await params;
  const learner = await getLearner();
  if (!learner) return <SignInScreen />;
  const row = await getPractice(learner.id, practiceId).catch((err) => {
    if (err instanceof LearningError && err.status === 404) return null;
    throw err;
  });
  if (!row || row.outcomeId !== outcomeId) notFound();

  return (
    <AppShell learner={learner} active={{ kind: "outcome", id: outcomeId }} focus>
      <PracticeSession initial={practiceView(row.state)} outcomeHref={`/o/${outcomeId}`} />
    </AppShell>
  );
}
