"use client";

import { useState } from "react";
import Link from "next/link";
import type { InvitationAnswer, InvitationStage } from "@/lib/learning/learner-context";
import { Button, buttonClass } from "@/components/ui/button";
import { CopyPrompt } from "@/components/you/copy-prompt";

/**
 * The Desk's invitation to bring what the learner's own AI knows about them
 * into `/you`, or its one smaller reminder. Everything else on the Desk works
 * around it, and it goes the moment it's answered.
 */
export function BringYourAi({ stage, prompt }: { stage: InvitationStage; prompt: string }) {
  const [answered, setAnswered] = useState(false);
  if (answered) return null;

  /** Answered as far as the learner can tell, whatever the network does: at worst it asks again next visit. */
  const answer = (value: InvitationAnswer) => {
    setAnswered(true);
    void fetch("/api/you/invitation", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ answer: value }), keepalive: true }).catch(() => {});
  };

  if (stage === "remind")
    return (
      <section aria-label="Bring what your AI knows about you" className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-rule-soft py-3">
        <p className="min-w-0 flex-1 basis-64 text-ui text-ink-soft">Now you&apos;ve seen how I teach: bring what your AI knows about you, and it&apos;ll fit you better.</p>
        <div className="flex items-center gap-2">
          <Link href="/you" className={buttonClass({ variant: "secondary" })}>
            Bring it over
          </Link>
          <Button type="button" variant="ghost" onClick={() => answer("dismiss")}>
            No thanks
          </Button>
        </div>
      </section>
    );

  return (
    <section aria-labelledby="bring-heading" className="mt-8 max-w-2xl rounded-[var(--radius-card)] bg-paper-sunk px-5 py-5">
      <h2 id="bring-heading" className="display text-display font-medium">
        Already talk to an AI? <span className="display-italic text-living">Bring what it knows about you.</span>
      </h2>
      <p className="mt-2 max-w-prose text-ui leading-relaxed text-ink-soft">It makes everything Broadly teaches fit you better: the examples, the pitch, how much it says at once.</p>
      <div className="mt-4">
        <CopyPrompt prompt={prompt} next="Paste it into your AI, then come back with its answer." />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Link href="/you?paste" className={buttonClass()}>
          Paste its answer
        </Link>
        <Button type="button" variant="ghost" onClick={() => answer("skip")}>
          Skip for now
        </Button>
      </div>
    </section>
  );
}
