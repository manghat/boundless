import type { Metadata } from "next";
import { getLearner } from "@/lib/learner";
import { CONTEXT_EXPORT_PROMPT } from "@/lib/ai/prompts";
import { readLearnerContext } from "@/lib/learning/learner-context-service";
import { AppShell } from "@/components/shell/app-shell";
import { SignInScreen } from "@/components/shell/sign-in-screen";
import { ContextPage } from "@/components/you/context-page";
import { CopyPrompt } from "@/components/you/copy-prompt";
import { YourRecord } from "@/components/you/your-record";

export const metadata: Metadata = { title: "What I keep in mind about you" };

/** The Learner Context, in the learner's own words: theirs to write, paste, edit and clear. */
export default async function YouPage({ searchParams }: { searchParams: Promise<{ paste?: string }> }) {
  const learner = await getLearner();
  if (!learner) return <SignInScreen />;
  const context = await readLearnerContext(learner.id);
  // The Desk sends learners here with the answer on their clipboard.
  const focus = (await searchParams).paste !== undefined;

  return (
    <AppShell learner={learner} active={{ kind: "you" }}>
      <ContextPage
        initial={context}
        focus={focus}
        onboarding={
          <div className="mt-4">
            <CopyPrompt prompt={CONTEXT_EXPORT_PROMPT} next="Paste it into your AI, then paste its answer into the box below." />
          </div>
        }
      >
        <YourRecord />
      </ContextPage>
    </AppShell>
  );
}
