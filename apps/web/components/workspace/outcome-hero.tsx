"use client";
/**
 * The outcome, in the learner's words, as a headline they can refine in
 * place. Origin candidate and Bloom lens are quiet metadata beneath it.
 */
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { Calibration, OutcomeCandidate } from "@/lib/learning/schemas";
import { friendlyError } from "./derive";
import { BLOOM_WORDS, BloomMark } from "./ui";

const FAMILIARITY: Record<Calibration["familiarity"], string> = {
  new: "New to this",
  "heard-of-it": "Heard of it",
  "used-it": "Have used it",
  "teach-it": "Could teach it",
};
const INTENT: Record<Calibration["intent"], string> = {
  curious: "Curious",
  "for-work": "For work",
  "build-something": "To build something",
  "teach-others": "To teach others",
};
const PATH: Record<Calibration["path"], string> = {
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
  onRefined,
}: {
  outcomeId: string;
  label: string;
  origin: OutcomeCandidate | null;
  calibration: Calibration;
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

  const beganAs = origin && origin.label.trim() !== label.trim() ? origin.label : null;

  return (
    <header className="animate-rise">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <p className="eyebrow">Outcome workspace</p>
        {!editing ? (
          <button
            type="button"
            onClick={begin}
            className="group inline-flex items-center gap-1.5 rounded-md text-[0.8125rem] font-medium text-ink-faint transition-colors hover:text-ink"
          >
            <Pencil className="size-3.5 transition-transform duration-300 group-hover:-rotate-12" aria-hidden />
            Refine in your words
          </button>
        ) : null}
      </div>

      {editing ? (
        <form
          className="mt-3"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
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
              "display block w-full resize-none overflow-hidden rounded-xl border-0 border-b-2 bg-transparent px-0 pb-2 text-[clamp(1.875rem,4.6vw,3.75rem)] leading-[1.08] outline-none",
              "placeholder:text-ink-faint disabled:opacity-60",
              error ? "border-danger/60" : "border-living",
            )}
          />
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? "Saving…" : "Save my wording"}
            </Button>
            <Button type="button" variant="ghost" size="sm" disabled={saving} onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <p id={hintId} className="text-[0.8125rem] text-ink-faint">
              Enter to save · Esc to cancel · {MAX - draft.length} left
            </p>
          </div>
          {error ? (
            <p role="alert" className="mt-2 text-sm text-danger">
              {error}
            </p>
          ) : null}
        </form>
      ) : (
        <h1 className="display mt-3 max-w-[22ch] text-[clamp(1.875rem,4.6vw,3.75rem)] [text-wrap:balance] sm:max-w-[28ch]">
          <button
            type="button"
            onClick={begin}
            title="Refine in your own words"
            className="rounded-lg text-left transition-colors duration-200 hover:text-living focus-visible:text-living"
          >
            {label}
          </button>
        </h1>
      )}

      <div aria-live="polite">
        <AnimatePresence initial={false}>
          {justSaved ? (
            <motion.p
              initial={reduce ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <span className="mt-3 flex items-start gap-2 text-sm text-living">
                <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
                Your words stand. Plans made for the old wording will offer a refresh — only when you’re ready.
              </span>
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>

      {origin?.payoff ? <p className="display-italic mt-5 max-w-2xl text-lg leading-snug text-ink-soft sm:text-xl">{origin.payoff}</p> : null}

      <dl className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.8125rem] text-ink-faint">
        {origin ? (
          <div className="flex items-center gap-2">
            <dt className="sr-only">Bloom lens</dt>
            <dd className="flex items-center gap-2">
              <BloomMark level={origin.bloom} />
              <span>
                <span className="text-ink-soft">{BLOOM_WORDS[origin.bloom]}</span> lens
              </span>
            </dd>
          </div>
        ) : null}
        <div className="flex items-center gap-2">
          <dt className="sr-only">Where it began</dt>
          <dd>
            {origin ? (
              <>
                {origin.support === "extension" ? "Stretches beyond one video" : "Within reach of the video"}
                {beganAs ? <span className="text-ink-faint"> · began as “{beganAs}”</span> : null}
              </>
            ) : (
              "In your own words from the start"
            )}
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="sr-only">What you told us</dt>
          <dd>
            {FAMILIARITY[calibration.familiarity]} · {INTENT[calibration.intent]} · {PATH[calibration.path]}
          </dd>
        </div>
      </dl>
    </header>
  );
}
