"use client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

/** Resource coverage as a quiet ring plus a phrase — never a score. */
export function CoverageRing({ fraction, phrase }: { fraction: number; phrase: string }) {
  const reduce = useReducedMotion();
  const r = 13;
  const c = 2 * Math.PI * r;
  const f = Math.min(1, Math.max(0, fraction));
  return (
    <div className="flex items-center gap-2.5" title={phrase}>
      <svg viewBox="0 0 32 32" className="size-8 shrink-0 -rotate-90" role="img" aria-label={`Coverage: ${phrase}`}>
        <circle cx="16" cy="16" r={r} fill="none" strokeWidth="3" className="stroke-rule-soft" />
        <motion.circle
          cx="16"
          cy="16"
          r={r}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          className="stroke-living"
          strokeDasharray={c}
          initial={false}
          animate={{ strokeDashoffset: c * (1 - f) }}
          transition={reduce ? { duration: 0 } : { duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="hidden min-w-0 md:block">
        <p className="eyebrow leading-none">In this video</p>
        <p className="mt-1 truncate text-[0.8125rem] leading-none text-ink-soft">{phrase}</p>
      </div>
    </div>
  );
}

/** Lives inside the app header: back to the outcome, its label, and how far you are. */
export function StudyHeader({
  outcomeId,
  outcomeLabel,
  fraction,
  phrase,
}: {
  outcomeId: string;
  outcomeLabel: string;
  fraction: number;
  phrase: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
      <Link
        href={`/o/${outcomeId}`}
        aria-label={`Back to your outcome: ${outcomeLabel}`}
        className="group grid size-9 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-paper-sunk hover:text-ink"
      >
        <ArrowLeft className="size-[1.125rem] transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:-translate-x-0.5" />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="eyebrow leading-none">Studying toward</p>
        <p className="display mt-1 truncate text-[1.0625rem] leading-tight sm:text-lg" title={outcomeLabel}>
          {outcomeLabel}
        </p>
      </div>
      <CoverageRing fraction={fraction} phrase={phrase} />
    </div>
  );
}
