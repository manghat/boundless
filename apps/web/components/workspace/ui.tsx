"use client";
/**
 * Small shared pieces for the Outcome Workspace. Nothing here knows about
 * plans or maps — just the visual vocabulary (marks, rings, disclosure).
 */
import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import type { BloomLevel, ProgressState } from "@/lib/learning/schemas";

// ---------------------------------------------------------------------------
// Section header
// ---------------------------------------------------------------------------

export function SectionHeader({
  id,
  eyebrow,
  title,
  lede,
  aside,
  className,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  lede?: React.ReactNode;
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-8 gap-y-3", className)}>
      <div className="min-w-0 max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="display mt-2 text-[1.75rem] sm:text-[2.125rem]">
          {title}
        </h2>
        {lede ? <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">{lede}</p> : null}
      </div>
      {aside}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Bloom lens — six bars, climbing. Shape, not colour, carries the level.
// ---------------------------------------------------------------------------

const BLOOM_ORDER: BloomLevel[] = ["remember", "understand", "apply", "analyze", "evaluate", "create"];

export const BLOOM_WORDS: Record<BloomLevel, string> = {
  remember: "Remember",
  understand: "Understand",
  apply: "Apply",
  analyze: "Analyze",
  evaluate: "Evaluate",
  create: "Create",
};

export function BloomMark({ level, className }: { level: BloomLevel; className?: string }) {
  const at = BLOOM_ORDER.indexOf(level);
  return (
    <svg viewBox="0 0 24 14" className={cn("h-3.5 w-6", className)} aria-hidden>
      {BLOOM_ORDER.map((_, i) => {
        const h = 4 + i * 2;
        return <rect key={i} x={i * 4} y={14 - h} width="2.6" height={h} rx="1.1" className={i <= at ? "fill-living" : "fill-rule"} />;
      })}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Progress marks — outline → tinted → filled → glowing. Mirrors the map.
// ---------------------------------------------------------------------------

export const STATE_WORDS: Record<ProgressState, string> = {
  "not-yet": "Not yet",
  "in-view": "In view",
  engaged: "Engaged",
  demonstrated: "Demonstrated",
};

export function StateMark({ state, className }: { state: ProgressState; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cn("size-4 shrink-0", className)} aria-hidden>
      {state === "demonstrated" ? <circle cx="8" cy="8" r="7.5" className="fill-living-bright/25" /> : null}
      <circle
        cx="8"
        cy="8"
        r="4.6"
        className={cn(
          state === "not-yet" && "fill-none stroke-ink-faint",
          state === "in-view" && "fill-living-wash stroke-living/60",
          state === "engaged" && "fill-living/55 stroke-living",
          state === "demonstrated" && "fill-living stroke-living",
        )}
        strokeWidth="1.4"
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Coverage ring — a ring, never a percentage
// ---------------------------------------------------------------------------

export function CoverageRing({ fraction, label, size = 40 }: { fraction: number; label: string; size?: number }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 36 36" width={size} height={size} role="img" aria-label={label} className="shrink-0 -rotate-90">
      <circle cx="18" cy="18" r={r} fill="none" strokeWidth="3" className="stroke-rule" />
      <motion.circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        className="stroke-living"
        strokeDasharray={c}
        initial={{ strokeDashoffset: reduce ? c * (1 - fraction) : c }}
        animate={{ strokeDashoffset: c * (1 - fraction) }}
        transition={{ duration: reduce ? 0 : 1.1, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Disclosure — "why" is always one tap away
// ---------------------------------------------------------------------------

export function Disclosure({
  label,
  openLabel,
  children,
  defaultOpen = false,
  className,
}: {
  label: string;
  openLabel?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const reduce = useReducedMotion();
  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="group inline-flex items-center gap-1.5 rounded-md text-[0.8125rem] font-medium text-ink-soft transition-colors hover:text-ink"
      >
        {open ? (openLabel ?? label) : label}
        <ChevronDown className={cn("size-3.5 transition-transform duration-300 ease-[var(--ease-out-soft)]", open && "rotate-180")} aria-hidden />
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={id}
            key="body"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-2.5">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Skeleton + status bits
// ---------------------------------------------------------------------------

/** A line of "someone is writing this". Shimmer is decoration; the label is for assistive tech. */
export function SkeletonLines({ lines = 2, className, label = "Loading" }: { lines?: number; className?: string; label?: string }) {
  return (
    <div className={cn("space-y-2.5", className)} role="status" aria-label={label}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="relative h-3.5 overflow-hidden rounded-full bg-paper-deep/70" style={{ width: `${i === lines - 1 ? 62 : 100 - i * 8}%` }}>
          <div className="shimmer absolute inset-0" />
        </div>
      ))}
    </div>
  );
}

/** The workspace's pulse: a small dot that breathes while Broadly is working. */
export function Pulse({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-flex size-2.5 shrink-0", className)} aria-hidden>
      <span className="absolute inset-0 rounded-full bg-living-bright opacity-60 motion-safe:animate-ping" />
      <span className="relative size-2.5 rounded-full bg-living" />
    </span>
  );
}

export function LocalDate({ iso, className }: { iso: string; className?: string }) {
  // Locale and timezone differ between server and browser; the browser wins.
  const text = new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return (
    <time dateTime={iso} className={className} suppressHydrationWarning>
      {text}
    </time>
  );
}

export function ErrorNote({
  title,
  children,
  action,
  className,
}: {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div role="alert" className={cn("rounded-[var(--radius-card)] border border-danger/25 bg-danger/[0.06] px-4 py-3.5", className)}>
      <p className="text-sm font-medium text-ink">{title}</p>
      {children ? <p className="mt-1 text-sm leading-relaxed text-ink-soft">{children}</p> : null}
      {action ? <div className="mt-3 flex flex-wrap items-center gap-2">{action}</div> : null}
    </div>
  );
}

/** A seed of a map: used by the loading screen and the empty map. Pure SVG so it can render on the server. */
export function ConstellationSketch({ className }: { className?: string }) {
  const pts: [number, number, number][] = [
    [160, 120, 9],
    [86, 70, 5],
    [236, 66, 6],
    [64, 168, 4.5],
    [250, 170, 5.5],
    [140, 196, 4],
    [206, 28, 3.5],
  ];
  const lines: [number, number][] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [0, 5],
    [2, 6],
  ];
  return (
    <svg viewBox="0 0 320 224" className={className} aria-hidden>
      {lines.map(([a, b], i) => (
        <line
          key={i}
          x1={pts[a]![0]}
          y1={pts[a]![1]}
          x2={pts[b]![0]}
          y2={pts[b]![1]}
          className="stroke-rule"
          strokeWidth="1.2"
          strokeDasharray="3 5"
        />
      ))}
      {pts.map(([x, y, r], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r}
          className={cn(i === 0 ? "fill-living/70" : "fill-paper-deep stroke-rule", "origin-center animate-breathe")}
          style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: `${i * 0.35}s` }}
          strokeWidth="1.2"
        />
      ))}
    </svg>
  );
}
