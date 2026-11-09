import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLearner } from "@/lib/learner";
import { db } from "@/lib/db";
import { commonGroundOps } from "@/lib/ai/common-ground";
import { loadCommonGroundReview, LARGEST, type OwnerOverride, type ReviewIdea, type ReviewMember, type ReviewPair } from "@/lib/learning/common-ground-review";
import { Wordmark } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { SectionHead } from "@/components/ui/section-head";
import { VerdictForm } from "@/components/owner/verdict-form";
import { ownerVerdict } from "./actions";

export const metadata: Metadata = { title: "Common Ground", robots: { index: false } };

/**
 * The owner's review of Common Ground (#300): flagged Common Ideas and the
 * largest 20, each under its centre, with Promote and Retire. Owner only;
 * anyone else gets not-found. Reached from the Desk alert; no navigation.
 */
export default async function CommonGroundPage() {
  const learner = await getLearner();
  if (!learner?.isOwner) notFound();
  const review = await loadCommonGroundReview(db, commonGroundOps());

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-16 max-w-4xl items-center gap-4 px-5 sm:px-8">
        <Wordmark />
        <span className="eyebrow">Common Ground</span>
        <div className="flex-1" />
        <ThemeToggle />
      </header>
      <main className="mx-auto max-w-4xl space-y-12 px-5 pb-24 sm:px-8">
        <Section
          id="flagged"
          label="Flagged"
          ideas={review.flagged}
          lede="Each one is still in use. Retire a wrong member, or promote a near miss."
          empty="Nothing is flagged for a look."
        />
        <Section id="largest" label={`Largest ${LARGEST}`} ideas={review.largest} empty="No Common Ideas yet. They appear after the first rebuild." />
        {review.overrides.length ? <Overrides overrides={review.overrides} /> : null}
      </main>
    </div>
  );
}

function Section({ id, label, ideas, lede, empty }: { id: string; label: string; ideas: ReviewIdea[]; lede?: string; empty: string }) {
  return (
    <section aria-labelledby={id}>
      <SectionHead id={id} label={label} meta={ideas.length || null} lede={lede} />
      {ideas.length ? (
        <ol className="mt-4 space-y-4">
          {ideas.map((idea) => (
            <li key={idea.centre.key}>
              <Idea idea={idea} />
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-small text-ink-faint">{empty}</p>
      )}
    </section>
  );
}

function Idea({ idea }: { idea: ReviewIdea }) {
  const centre = idea.centre.key;
  return (
    <article className="card p-4">
      <h3 className="display text-lead font-medium leading-snug">{idea.centre.label}</h3>
      <p className="text-small text-ink-soft">
        {idea.centre.videoTitle} · {idea.members.length + 1} videos
      </p>
      {idea.reasons.length ? <p className="mt-1 text-small text-ember-deep">Flagged: {idea.reasons.join("; ")}</p> : null}

      <ul className="mt-3 divide-y divide-rule-soft border-t border-rule-soft">
        {idea.members.map((m) => (
          <Row key={m.key} pair={m} detail={memberDetail(m)} byYou={m.byYou}>
            <VerdictForm action={ownerVerdict} aKey={centre} bKey={m.key} verdict="different" />
          </Row>
        ))}
        {idea.yours.map((p) => (
          <Row key={p.key} pair={p} detail={p.verdict === "different" ? "retired" : "promoted, not joined yet"} byYou>
            <VerdictForm action={ownerVerdict} aKey={centre} bKey={p.key} verdict={p.verdict === "different" ? "same" : "different"} />
          </Row>
        ))}
      </ul>

      {idea.almost.length ? (
        <>
          <p className="eyebrow mt-4">Almost</p>
          <ul className="mt-1 divide-y divide-rule-soft">
            {idea.almost.map((p) => (
              <Row key={p.key} pair={p} detail={p.verdict === "unsure" ? "judged unsure" : "judged a different grain"} byYou={false}>
                <VerdictForm action={ownerVerdict} aKey={centre} bKey={p.key} verdict="same" />
              </Row>
            ))}
          </ul>
        </>
      ) : null}
    </article>
  );
}

const closeness = (n: number | null) => (n === null ? "no closeness yet" : n.toFixed(2));

function memberDetail(m: ReviewMember) {
  return [m.role, `tried ${m.tried}, passed ${m.passed}`, m.flag].filter(Boolean).join(" · ");
}

function Row({ pair, detail, byYou, children }: { pair: ReviewPair | ReviewMember; detail: string; byYou: boolean; children: React.ReactNode }) {
  return (
    <li className="flex flex-wrap items-start gap-x-4 gap-y-1 py-2">
      <div className="min-w-0 flex-1">
        <p className="text-ui text-ink">
          {pair.label} <span className="text-ink-soft">· {pair.videoTitle}</span>
        </p>
        <p className="font-mono text-caption text-ink-faint">
          {closeness(pair.closeness)} · {detail}
          {byYou ? " · by you" : ""}
        </p>
      </div>
      <div className="shrink-0">{children}</div>
    </li>
  );
}

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Owner verdicts not shown under a centre above (the centre moved, or no Common Idea is left), so each can still be undone. */
function Overrides({ overrides }: { overrides: OwnerOverride[] }) {
  return (
    <section aria-labelledby="overrides">
      <SectionHead id="overrides" label="Your overrides" meta={overrides.length} lede="Your decisions on pairs not shown under a centre above. The opposite button undoes each." />
      <ul className="mt-3 divide-y divide-rule-soft border-t border-rule-soft">
        {overrides.map((o) => (
          <li key={`${o.a.key} ${o.b.key}`} className="flex flex-wrap items-start gap-x-4 gap-y-1 py-2">
            <div className="min-w-0 flex-1">
              <p className="text-ui text-ink">
                {o.a.label} <span className="text-ink-soft">· {o.a.videoTitle}</span>
                <span className="text-ink-faint"> and </span>
                {o.b.label} <span className="text-ink-soft">· {o.b.videoTitle}</span>
              </p>
              <p className="font-mono text-caption text-ink-faint">
                {o.verdict === "different" ? "Retired" : "Promoted"} by you · {day.format(o.at)} · {o.reason}
              </p>
            </div>
            <div className="shrink-0">
              <VerdictForm action={ownerVerdict} aKey={o.a.key} bKey={o.b.key} verdict={o.verdict === "different" ? "same" : "different"} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
