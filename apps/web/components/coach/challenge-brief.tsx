"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import type { Challenge, MapNode, ProgressState } from "@/lib/learning/schemas";
import { cn } from "@/lib/cn";
import { KIND_LABEL, STATE_LABEL } from "./copy";
import { StateGlyph } from "./glyphs";

type Props = {
  challenge: Challenge;
  nodes: MapNode[];
  nodeStates?: Record<string, ProgressState>;
  collapsed: boolean;
  onToggle: () => void;
};

/**
 * The challenge itself: the prompt in the coach's editorial voice, what it's
 * for, the concepts in play, and a preview of what strong evidence tends to
 * show. Collapses to a single sticky line once the conversation is under way.
 */
export function ChallengeBrief({ challenge, nodes, nodeStates, collapsed, onToggle }: Props) {
  const reduce = useReducedMotion();
  const inPlay = challenge.nodeIds.map((id) => nodes.find((n) => n.id === id)).filter((n): n is MapNode => Boolean(n));

  return (
    <section
      aria-label="The challenge"
      className={cn("bg-paper-raised", collapsed ? "sticky top-0 z-10 border-b border-rule-soft" : "px-5 pb-6 pt-5")}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={!collapsed}
        className={cn(
          "group flex w-full items-center gap-3 text-left",
          collapsed ? "px-5 py-3 hover:bg-paper-sunk/60" : "mb-3 rounded-md",
        )}
      >
        <span className="eyebrow shrink-0">The challenge</span>
        {collapsed && <span className="min-w-0 flex-1 truncate text-sm text-ink-soft">{challenge.prompt}</span>}
        {!collapsed && <span className="flex-1" />}
        <span className="inline-flex shrink-0 items-center gap-1 text-xs text-ink-faint transition-colors group-hover:text-ink">
          {collapsed ? "Show" : "Hide"}
          <ChevronDown className={cn("size-3.5 transition-transform duration-300", !collapsed && "rotate-180")} aria-hidden />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            key="brief"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="font-display text-[1.1875rem] leading-[1.4] tracking-[-0.005em] text-ink [font-variation-settings:'SOFT'_60,'WONK'_0]">
              {challenge.prompt}
            </p>

            <div className="mt-5">
              <p className="eyebrow">What it&rsquo;s for</p>
              <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-soft">{challenge.payoff}</p>
            </div>

            {inPlay.length > 0 && (
              <div className="mt-5">
                <p className="eyebrow">Ideas in play</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {inPlay.map((n) => {
                    const state = nodeStates?.[n.id] ?? "not-yet";
                    return (
                      <li
                        key={n.id}
                        title={`${n.label} — ${STATE_LABEL[state]}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper px-2.5 py-1 text-[0.8125rem] text-ink"
                      >
                        <StateGlyph state={state} className="size-3.5" />
                        {n.label}
                        <span className="sr-only">, {STATE_LABEL[state]}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {challenge.rubric.length > 0 && (
              <div className="mt-5">
                <p className="eyebrow">What I&rsquo;ll be listening for</p>
                <ul className="mt-2 space-y-2">
                  {challenge.rubric.map((item, i) => (
                    <motion.li
                      key={item}
                      initial={reduce ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: reduce ? 0 : 0.12 + i * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="flex gap-2.5 text-[0.9375rem] leading-snug text-ink-soft"
                    >
                      <svg viewBox="0 0 20 20" className="mt-[0.2rem] size-4 shrink-0" aria-hidden>
                        <circle cx="10" cy="10" r="6.5" fill="none" strokeWidth="1.5" strokeDasharray="2 2.6" strokeLinecap="round" className="stroke-ink-faint" />
                      </svg>
                      <span>{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            )}
            <span className="sr-only">{KIND_LABEL[challenge.kind]}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
