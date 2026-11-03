"use client";
/**
 * The outcome, in the learner's words, as a one-line headline they can refine
 * in place. An articulated outcome (spec #254) rests as its headline, a
 * quieter "Shown by: …" line, "Here's what I'll plan for" when the capability
 * differs, one plain-words kind chip (Bloom is named only under "Why this
 * kind?") and its purpose one tap away. A legacy outcome keeps its Bloom lens
 * and bars. The lede and the rest of the metadata sit behind "About".
 */
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Info, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { Calibration, OutcomeCandidate } from "@/lib/learning/schemas";
import { KIND_WORDS, outcomeStatement, showsPlanFor, type OutcomePurpose, type PurposeOption, type StatementVersion } from "@/lib/learning/outcome-statement";
import { friendlyError } from "./derive";
import { BLOOM_WORDS, BloomMark } from "./ui";

const FAMILIARITY: Record<Calibration["familiarity"], string> = {
  new: "New to this",
  "heard-of-it": "Heard of it",
  "used-it": "Have used it",
  "teach-it": "Could teach it",
};
const INTENT: Record<NonNullable<Calibration["intent"]>, string> = {
  curious: "Curious",
  "for-work": "For work",
  "build-something": "To build something",
  "teach-others": "To teach others",
};
const PATH: Record<NonNullable<Calibration["path"]>, string> = {
  "just-the-essentials": "Just the essentials",
  thorough: "Thorough",
  "hands-on": "Hands-on",
};

const MAX = 200;

export function OutcomeHero({
  outcomeId,
  label,
  origin,
  calibration,
  statement = null,
  purpose = null,
  onRefined,
}: {
  outcomeId: string;
  label: string;
  origin: OutcomeCandidate | null;
  calibration: Calibration;
  /** The current Outcome Statement version; null on a legacy outcome. */
  statement?: StatementVersion | null;
  purpose?: OutcomePurpose | null;
  /** The server accepted new wording. */
  onRefined: (label: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(label);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const hintId = useId();
  const reduce = useReducedMotion();

  // Grow the field with its words, like the headline it replaces.
  useEffect(() => {
    const el = area.current;
    if (!editing || !el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [draft, editing]);

  useEffect(() => {
    if (editing) {
      const el = area.current;
      el?.focus();
      el?.setSelectionRange(el.value.length, el.value.length);
    }
  }, [editing]);

  useEffect(() => {
    if (!justSaved) return;
    const t = setTimeout(() => setJustSaved(false), 5200);
    return () => clearTimeout(t);
  }, [justSaved]);

  function begin() {
    setDraft(label);
    setError(null);
    setEditing(true);
  }

  async function save() {
    const next = draft.trim();
    if (next === label) {
      setEditing(false);
      return;
    }
    if (next.length < 3) {
      setError("Give it a few more words — what do you want to be able to do?");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/outcomes/${outcomeId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ label: next }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "That didn't save.");
      onRefined(next);
      setEditing(false);
      setJustSaved(true);
    } catch (err) {
      setError(friendlyError(err, "That didn't save. Your old wording is still here."));
    } finally {
      setSaving(false);
    }
  }

  const parts = outcomeStatement({ label, statement, purpose });
  const planFor = showsPlanFor({ label, statement, purpose });
  const beganAs = origin && origin.label.trim() !== label.trim() ? origin.label : null;
  const support = origin ? (origin.support === "extension" ? "Stretches beyond one video" : "Within reach of the video") : "In your own words from the start";

  return (
    <header className="min-w-0 flex-1 animate-rise">
      {editing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
          className="py-1"
        >
          <label htmlFor={`${hintId}-field`} className="sr-only">
            Your outcome, in your own words
          </label>
          <textarea
            id={`${hintId}-field`}
            ref={area}
            value={draft}
            rows={1}
            maxLength={MAX}
            disabled={saving}
            aria-describedby={hintId}
            aria-invalid={Boolean(error)}
            onChange={(e) => setDraft(e.target.value.replace(/\n/g, " "))}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void save();
              }
              if (e.key === "Escape") {
                e.preventDefault();
                setEditing(false);
              }
            }}
            className={cn(
              "display block w-full max-w-3xl resize-none overflow-hidden rounded-none border-0 border-b-2 bg-transparent px-0 pb-1 text-display leading-snug outline-none",
              "placeholder:text-ink-faint disabled:opacity-60",
              error ? "border-danger/60" : "border-living",
            )}
          />
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? "Saving…" : "Save my wording"}
            </Button>
            <Button type="button" variant="ghost" size="sm" disabled={saving} onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <p id={hintId} className="text-small text-ink-faint">
              Enter to save · Esc to cancel · {MAX - draft.length} left
            </p>
          </div>
          {error ? (
            <p role="alert" className="mt-2 text-body text-danger">
              {error}
            </p>
          ) : null}
        </form>
      ) : (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 lg:flex-nowrap">
          <div className="flex min-w-0 max-w-full items-center gap-1">
            <h1 className="display min-w-0 text-display leading-tight font-medium">
              <button
                type="button"
                onClick={begin}
                title={label}
                className="line-clamp-2 rounded-md text-left transition-colors duration-200 hover:text-living focus-visible:text-living lg:line-clamp-none lg:block lg:max-w-full lg:truncate"
              >
                {label}
              </button>
            </h1>
            <button
              type="button"
              onClick={begin}
              aria-label="Refine in your words"
              title="Refine in your words"
              className="relative grid size-6 shrink-0 place-items-center rounded-md text-ink-faint after:absolute after:-inset-1.5 after:content-[''] transition-colors hover:bg-paper-sunk hover:text-ink"
            >
              <Pencil className="size-3" aria-hidden />
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {parts.articulated && parts.kind ? (
              <>
                <span className={chip}>
                  <span className="sr-only">Kind: </span>
                  <span className="text-ink">{KIND_WORDS[parts.kind]}</span>
                </span>
                <Pop label="Why this kind?">
                  <p className="text-small leading-snug text-ink-soft">
                    <span className="text-ink">{KIND_WORDS[parts.kind]}</span>
                    {parts.kindSource === "chosen" ? " is the kind you picked" : " is the kind your words point to"}
                    {parts.shownBy ? <>: you&rsquo;d show it by {lowerFirst(parts.shownBy)}</> : null}
                    {purpose ? <>, {purposeClause(purpose)}</> : null}.
                  </p>
                  <p className="mt-2 text-caption text-ink-faint">In Bloom&rsquo;s terms, it&rsquo;s {BLOOM_WORDS[parts.kind].toLowerCase()}. A kind of capability, never a rank.</p>
                </Pop>
                <Pop label="Your reason">
                  <p className="text-small leading-snug text-ink">{parts.purpose ?? "No particular reason given, and that’s fine."}</p>
                </Pop>
              </>
            ) : origin ? (
              <span className={chip} title={`${BLOOM_WORDS[origin.bloom]} lens`}>
                <BloomMark level={origin.bloom} className="h-3 w-5" />
                <span>
                  <span className="text-ink">{BLOOM_WORDS[origin.bloom]}</span> lens
                </span>
              </span>
            ) : null}
            <span className={cn(chip, "hidden xl:inline-flex")}>{support}</span>
            <About origin={origin} calibration={calibration} beganAs={beganAs} support={support} articulated={parts.articulated} />
          </div>
        </div>
      )}

      {!editing && parts.articulated ? (
        <div className="mt-0.5 max-w-3xl space-y-0.5">
          {parts.shownBy ? (
            <p className="text-small text-ink-soft">
              <span className="text-ink-faint">Shown by:</span> {parts.shownBy}
            </p>
          ) : null}
          {planFor ? (
            <p className="text-small text-ink-soft">
              <span className="text-ink-faint">Here&rsquo;s what I&rsquo;ll plan for:</span> <span className="text-ink">{parts.capability}</span>
            </p>
          ) : null}
        </div>
      ) : null}

      <div aria-live="polite">
        <AnimatePresence initial={false}>
          {justSaved ? (
            <motion.p
              initial={reduce ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <span className="mt-1 flex items-start gap-1.5 text-small text-living">
                <Check className="mt-px size-3.5 shrink-0" aria-hidden />
                {parts.articulated ? "Your words stand. Your plans still fit, since what you’re after hasn’t changed." : "Your words stand. Plans made for the old wording will offer a refresh — only when you’re ready."}
              </span>
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}

const chip = "inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full border border-rule-soft px-2 text-caption text-ink-soft";

const lowerFirst = (s: string) => (/^I\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));

/** Purpose in the sentence: an option reads as a phrase, the learner's own words as "because …". */
const PURPOSE_CLAUSES: Record<PurposeOption, string> = {
  "for-work": "for work",
  "a-project": "for a project of yours",
  curiosity: "out of curiosity",
  "to-teach": "to teach someone",
};
const purposeClause = (p: OutcomePurpose) => ("option" in p ? PURPOSE_CLAUSES[p.option] : `because ${lowerFirst(p.words.trim())}`);

/** A quiet chip that opens a small panel; closed, its contents aren't on the page. */
function Pop({ label, icon, children }: { label: string; icon?: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="lg:relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className={cn(chip, "transition-colors hover:border-rule hover:text-ink", open && "border-rule text-ink")}
      >
        {icon}
        {label}
      </button>
      {open ? (
        <div
          id={panelId}
          className="card absolute inset-x-4 top-full z-30 mt-1 p-3.5 shadow-[var(--shadow-float)] sm:inset-x-6 lg:inset-x-auto lg:right-0 lg:mt-2 lg:w-[22rem]"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

/** The lede and the quiet metadata, one tap away so the map keeps its height. */
function About({
  origin,
  calibration,
  beganAs,
  support,
  articulated,
}: {
  origin: OutcomeCandidate | null;
  calibration: Calibration;
  beganAs: string | null;
  support: string;
  articulated: boolean;
}) {
  const told = [FAMILIARITY[calibration.familiarity], calibration.intent ? INTENT[calibration.intent] : null, calibration.path ? PATH[calibration.path] : null].filter(Boolean).join(" · ");
  return (
    <Pop label="About" icon={<Info className="size-3" aria-hidden />}>
      {origin?.payoff ? <p className="display-italic text-body leading-snug text-ink">{origin.payoff}</p> : null}
      <dl className={cn("space-y-1.5 text-small text-ink-soft", origin?.payoff && "mt-3 border-t border-rule-soft pt-3")}>
        {origin && !articulated ? (
          <div className="flex items-center gap-2">
            <dt className="sr-only">Bloom lens</dt>
            <dd className="flex items-center gap-2">
              <BloomMark level={origin.bloom} />
              <span>
                <span className="text-ink">{BLOOM_WORDS[origin.bloom]}</span> lens
              </span>
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="sr-only">Where it began</dt>
          <dd>
            {support}
            {beganAs ? <span className="text-ink-faint"> · began as “{beganAs}”</span> : null}
          </dd>
        </div>
        <div>
          <dt className="sr-only">What you told us</dt>
          <dd>{told}</dd>
        </div>
      </dl>
    </Pop>
  );
}
