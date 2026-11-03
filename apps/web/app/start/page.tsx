import type { Metadata } from "next";
import { getLearner } from "@/lib/learner";
import { AppShell } from "@/components/shell/app-shell";
import { SignInScreen } from "@/components/shell/sign-in-screen";
import { GoalForm } from "@/components/untangle/goal-form";

export const metadata: Metadata = { title: "Start from a goal" };

/** A goal-first outcome: no video needed. Broadly suggests a First Move on the workspace. */
export default async function StartPage() {
  const learner = await getLearner();
  if (!learner) return <SignInScreen />;
  return (
    <AppShell learner={learner} active={{ kind: "desk" }}>
      <div className="mx-auto max-w-2xl px-5 pb-24 pt-8 sm:px-8">
        <p className="eyebrow">Start from a goal</p>
        <h1 className="display mt-1 text-display-lg">No video needed. Say what you&apos;re after and Broadly will teach it.</h1>
        <div className="mt-8">
          <GoalForm />
        </div>
      </div>
    </AppShell>
  );
}
