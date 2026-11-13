import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLearner } from "@/lib/learner";
import { Wordmark } from "@/components/ui/brand";
import { readRetention } from "@/lib/learning/retention-store";
import { GAP_DAYS, MIN_TO_READ, readShare } from "@/lib/learning/retention";

export const metadata: Metadata = { title: "Is it working?", robots: { index: false } };
export const dynamic = "force-dynamic";

/**
 * The owner's page for the two learning numbers. Counts first; a share only
 * once there are enough to read. Definitions: docs/evals/learning-metrics.md.
 */
export default async function LearningPage({ searchParams }: { searchParams: Promise<{ owners?: string }> }) {
  const learner = await getLearner();
  if (!learner?.isOwner) notFound();
  const includeOwners = (await searchParams).owners === "1";
  const r = await readRetention({ includeOwners });
  const day = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "no evidence yet");

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-16 max-w-3xl items-center gap-4 px-4 sm:px-6">
        <Wordmark />
        <span className="eyebrow">Is it working?</span>
      </header>
      <main className="mx-auto max-w-3xl px-4 pb-24 sm:px-6">
        <p className="text-ui leading-relaxed text-ink-soft">
          {r.learners} learners since {day(r.since)}, {includeOwners ? "owners included" : "owners left out"}.{" "}
          <a className="underline decoration-rule underline-offset-2" href={includeOwners ? "/dev/learning" : "/dev/learning?owners=1"}>
            {includeOwners ? "Leave owners out" : "Include owners"}
          </a>
          . A share shows once there are {MIN_TO_READ} or more to read.
        </p>

        <section className="mt-10 border-t border-rule-soft pt-6">
          <h1 className="display text-display-lg font-medium">Held at {GAP_DAYS} days</h1>
          <p className="mt-2 max-w-xl text-ui leading-relaxed text-ink-soft">
            Of the Facts that landed in an Untangle and have since had a practice answer, how many came to mind unprompted the first time
            they came back.
          </p>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-ui">
            <dt className="text-ink-soft">Held</dt>
            <dd className="font-mono">{readShare(r.held.held, r.held.answered)}</dd>
            <dt className="text-ink-soft">Due, never practised</dt>
            <dd className="font-mono">{r.held.dueUnanswered}</dd>
            <dt className="text-ink-soft">Not due yet</dt>
            <dd className="font-mono">{r.held.notYetDue}</dd>
          </dl>
        </section>

        <section className="mt-10 border-t border-rule-soft pt-6">
          <h2 className="display text-display-lg font-medium">Came back</h2>
          <p className="mt-2 max-w-xl text-ui leading-relaxed text-ink-soft">
            Of the learners who closed an Untangle at least {GAP_DAYS} days ago, how many answered a practice question after it.
          </p>
          <p className="mt-4 font-mono text-ui">{readShare(r.cameBack.cameBack, r.cameBack.eligible)}</p>
        </section>

        <p className="mt-12 max-w-xl text-small leading-relaxed text-ink-faint">
          Learners who come back are self-selected, so Held reads high: it says what those who returned kept, not what everyone kept.
          Due-but-unpractised Facts are shown, never counted as forgotten.
        </p>
      </main>
    </div>
  );
}
