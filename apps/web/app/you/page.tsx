import type { Metadata } from "next";
import { getLearner } from "@/lib/learner";
import { readLearnerContext } from "@/lib/learning/learner-context-service";
import { AppShell } from "@/components/shell/app-shell";
import { SignInScreen } from "@/components/shell/sign-in-screen";
import { ContextPage } from "@/components/you/context-page";

export const metadata: Metadata = { title: "What I keep in mind about you" };

/** The Learner Context, in the learner's own words: theirs to write, paste, edit and clear. */
export default async function YouPage() {
  const learner = await getLearner();
  if (!learner) return <SignInScreen />;
  const context = await readLearnerContext(learner.id);

  return (
    <AppShell learner={learner} active={{ kind: "you" }}>
      <ContextPage initial={context} />
    </AppShell>
  );
}
