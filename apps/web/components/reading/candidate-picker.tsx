"use client";
import { useId } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, ChevronDown, RotateCcw } from "lucide-react";
import type { BloomLevel, OutcomeCandidate } from "@/lib/learning/schemas";
import { cn } from "@/lib/cn";
import { BloomLens } from "./bloom-lens";

export type PartialCandidate =
  | {
      id?: string;
      label?: string;
      bloom?: BloomLevel;
      support?: "supported" | "extension";
      payoff?: string;
      rationale?: string;
    }
  | undefined;

export const OWN_WORDS = "own";
export const MAX_LABEL = 200;

/**
 * Outcome candidates as offers. Pick one and rewrite it in your own words, or
 * start from a blank line. Native radios underneath, so arrow keys just work.
 */
export function CandidatePicker({
  candidates,
  locked,
  selectedId,
  onSelect,
  drafts,
  onDraft,
}: {
  candidates: ReadonlyArray<PartialCandidate>;
  /** True while candidates are still streaming in: shown, but not yet pickable. */
  locked: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
  drafts: Record<string, string>;
  onDraft: (id: string, text: string) => void;
}) {
  const reduce = useReducedMotion();
  const name = useId();
  const shown = candidates.filter((c): c is NonNullable<PartialCandidate> & { id: string; label: string } => Boolean(c?.id && c.label));

  return (
    <div role="radiogroup" aria-label="What you could be able to do" aria-busy={locked}>
      <ul className="divide-y divide-rule-soft border-y border-rule-soft">
        {shown.map((c, i) => {
          const selected = selectedId === c.id;
          const original = c.label;
          const draft = drafts[c.id] ?? original;
          const edited = draft.trim() !== original.trim();
          return (
            <motion.li
              key={c.id}
              className={cn("transition-colors duration-300", selected && "bg-living-wash/60")}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: Math.min(i, 5) * 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              <label
                className={cn(
                  "group/c relative grid grid-cols-[1rem_1fr] gap-x-2.5 px-2 py-3 transition-colors duration-300",
                  locked ? "cursor-default" : "cursor-pointer hover:bg-paper-sunk/60",
                  selected && "hover:bg-transparent",
                  "has-[:focus-visible]:bg-paper-sunk/60",
                )}
              >
                <input
                  type="radio"
                  name={name}
                  value={c.id}
                  checked={selected}
                  disabled={locked}
                  onChange={() => onSelect(c.id)}
                  className="peer sr-only"
                />
                <Mark selected={selected} locked={locked} />
                <span className="min-w-0">
                  <span className="display block text-[0.9375rem] leading-snug font-medium text-balance">{c.label}</span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                    {c.support && <SupportBadge support={c.support} />}
                    {c.bloom && <BloomLens level={c.bloom} />}
                  </span>
                  {c.payoff && <span className="mt-1.5 block text-[0.75rem] leading-relaxed text-ink-soft">{c.payoff}</span>}
                </span>
              </label>

              <AnimatePresence initial={false}>
                {selected && (
                  <Editor
                    key="editor"
                    id={`draft-${c.id}`}
                    label="In your words"
                    value={draft}
                    placeholder={original}
                    onChange={(t) => onDraft(c.id, t)}
                    hint="Reword it until it sounds like you. Whatever you write here is what your map will be called."
                    onReset={edited ? () => onDraft(c.id, original) : undefined}
                    reduce={Boolean(reduce)}
                  />
                )}
              </AnimatePresence>
              {c.rationale && (
                <details className="group/why ml-[2.125rem] pr-2 pb-3">
                  <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded text-[0.75rem] text-ink-faint hover:text-ink [&::-webkit-details-marker]:hidden">
                    Why this one? <ChevronDown className="size-3 transition-transform group-open/why:rotate-180" aria-hidden />
                  </summary>
                  <p className="mt-1 text-[0.75rem] leading-relaxed text-ink-soft">{c.rationale}</p>
                </details>
              )}

            </motion.li>
          );
        })}

        {locked && shown.length > 0 && (
          <li className="px-2 py-3" aria-hidden>
            <span className="block h-4 w-2/3 rounded bg-paper-deep/70 shimmer" />
            <span className="mt-2 block h-3 w-1/3 rounded-md bg-paper-deep/50 shimmer" />
          </li>
        )}

        {!locked && (
          <li className={cn("transition-colors duration-300", selectedId === OWN_WORDS && "bg-living-wash/60")}>
            <label
              className={cn(
                "relative grid cursor-pointer grid-cols-[1rem_1fr] gap-x-2.5 px-2 py-3 transition-colors duration-300 hover:bg-paper-sunk/60",
                selectedId === OWN_WORDS && "hover:bg-transparent",
                "has-[:focus-visible]:bg-paper-sunk/60",
              )}
            >
              <input type="radio" name={name} value={OWN_WORDS} checked={selectedId === OWN_WORDS} onChange={() => onSelect(OWN_WORDS)} className="peer sr-only" />
              <Mark selected={selectedId === OWN_WORDS} locked={false} />
              <span>
                <span className="display-italic block text-[0.9375rem] leading-snug">Something else — in my own words</span>
                <span className="mt-1 block text-[0.75rem] text-ink-soft">Start from what you actually want to be able to do.</span>
              </span>
            </label>
            <AnimatePresence initial={false}>
              {selectedId === OWN_WORDS && (
                <Editor
                  key="own"
                  id="draft-own"
                  label="I want to be able to…"
                  value={drafts[OWN_WORDS] ?? ""}
                  placeholder="…explain how a neural network learns, to a friend, without notes"
                  onChange={(t) => onDraft(OWN_WORDS, t)}
                  hint="Start with a verb if you can — explain, build, debug, decide."
                  autoFocus
                  reduce={Boolean(reduce)}
                />
              )}
            </AnimatePresence>
          </li>
        )}
      </ul>
    </div>
  );
}

function Mark({ selected, locked }: { selected: boolean; locked: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "mt-0.5 grid size-4 place-items-center rounded-full border-[1.5px] transition-all duration-300 ease-[var(--ease-spring)]",
        "peer-focus-visible:ring-2 peer-focus-visible:ring-living peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-paper",
        selected ? "scale-110 border-living bg-living text-paper" : locked ? "border-rule" : "border-ink-faint",
      )}
    >
      {selected && <Check className="size-2.5" strokeWidth={3} />}
    </span>
  );
}

function SupportBadge({ support }: { support: "supported" | "extension" }) {
  return support === "supported" ? (
    <span className="inline-flex items-center gap-1 rounded bg-living-wash px-1.5 py-px text-[0.6875rem] font-medium text-living">
      <Check className="size-3" strokeWidth={3} aria-hidden /> This video gets you there
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded border border-dashed border-dusk/60 bg-dusk-wash px-1.5 py-px text-[0.6875rem] font-medium text-dusk">
      <ArrowUpRight className="size-3" strokeWidth={2.5} aria-hidden /> Needs more than this video
    </span>
  );
}

function Editor({
  id,
  label,
  value,
  placeholder,
  hint,
  onChange,
  onReset,
  autoFocus,
  reduce,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  hint: string;
  onChange: (text: string) => void;
  onReset?: () => void;
  autoFocus?: boolean;
  reduce: boolean;
}) {
  const left = MAX_LABEL - value.length;
  return (
    <motion.div
      initial={reduce ? false : { height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden"
    >
      <div className="px-2 pt-0.5 pb-3 pl-[2.125rem]">
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor={id} className="eyebrow">
            {label}
          </label>
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded text-[0.6875rem] text-ink-soft hover:text-ink"
            >
              <RotateCcw className="size-3" aria-hidden /> Use Broadly’s wording
            </button>
          )}
        </div>
        <textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, MAX_LABEL))}
          placeholder={placeholder}
          rows={2}
          maxLength={MAX_LABEL}
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus={autoFocus}
          className="display mt-1.5 block min-h-[3.25rem] w-full resize-none rounded-lg border border-rule bg-paper-raised px-3 py-2 text-[0.9375rem] leading-snug font-medium text-ink [field-sizing:content] placeholder:font-normal placeholder:text-ink-faint focus:border-living focus:outline-none focus:ring-3 focus:ring-living/15"
        />
        <p className="mt-1.5 flex justify-between gap-4 text-[0.6875rem] leading-snug text-ink-soft">
          <span>{hint}</span>
          {left < 40 && <span className="shrink-0 font-mono text-xs text-ink-faint">{left} left</span>}
        </p>
      </div>
    </motion.div>
  );
}

/** Narrow a streamed candidate to the full contract, or null if anything is missing. */
export function toOrigin(c: PartialCandidate): OutcomeCandidate | null {
  if (!c?.id || !c.label || !c.bloom || !c.support || !c.payoff || !c.rationale) return null;
  return { id: c.id, label: c.label, bloom: c.bloom, support: c.support, payoff: c.payoff, rationale: c.rationale };
}
