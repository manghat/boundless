"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ExternalLink } from "lucide-react";
import { cn } from "@/lib/cn";
import { WATCHING_LINES } from "./copy";

export type TrailStep = { key: string; label: string; state: "done" | "active" | "todo" };

export function Masthead({
  title,
  author,
  thumbnail,
  url,
  lengthLabel,
  mode,
  steps,
  longWait,
}: {
  title: string;
  author: string | null;
  thumbnail: string;
  url: string;
  lengthLabel: string | null;
  /** watching = nothing back yet · reading = results arriving · done · stopped */
  mode: "watching" | "reading" | "done" | "stopped";
  steps: TrailStep[];
  longWait: boolean;
}) {
  const reduce = useReducedMotion();
  const attending = mode === "watching" || mode === "reading";

  return (
    <header className="grid items-center gap-7 lg:grid-cols-[minmax(0,23rem)_1fr] lg:gap-12">
      <div className="relative aspect-video overflow-hidden rounded-[1.25rem] bg-paper-deep shadow-[var(--shadow-float)] ring-1 ring-rule-soft">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={thumbnail} alt="" className={cn("size-full object-cover transition-[filter,transform] duration-1000", attending && "scale-[1.03] saturate-[0.85]")} />
        {attending && (
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" aria-hidden />
            {!reduce && (
              <motion.div
                className="absolute inset-y-0 w-px bg-living-bright shadow-[0_0_18px_4px_color-mix(in_oklch,var(--color-living-bright)_60%,transparent)]"
                initial={{ left: "4%" }}
                animate={{ left: ["4%", "96%"] }}
                transition={{ duration: 3.4, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
                aria-hidden
              />
            )}
            {["top-3 left-3 border-t-2 border-l-2", "top-3 right-3 border-t-2 border-r-2", "bottom-3 left-3 border-b-2 border-l-2", "right-3 bottom-3 border-r-2 border-b-2"].map((c) => (
              <span key={c} className={cn("absolute size-4 animate-breathe rounded-[3px] border-paper/90", c)} aria-hidden />
            ))}
            <span className="absolute bottom-3 left-8 inline-flex items-center gap-2 rounded-full bg-ink/70 px-2.5 py-1 text-[0.6875rem] font-medium text-paper backdrop-blur-sm">
              <span className="size-1.5 animate-breathe rounded-full bg-living-bright" aria-hidden /> Watching with you in mind
            </span>
          </>
        )}
        {mode === "done" && (
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-paper-raised/95 px-2.5 py-1 text-[0.6875rem] font-medium text-living shadow-[var(--shadow-lift)]">
            <Check className="size-3" strokeWidth={3} aria-hidden /> Read
          </span>
        )}
      </div>

      <div className="min-w-0">
        <p className="eyebrow">Reading room{lengthLabel ? ` · ${lengthLabel}` : ""}</p>
        <h1 className="display mt-3 text-[clamp(1.75rem,3.6vw,2.75rem)] font-medium">{title}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 text-[0.9375rem] text-ink-soft">
          {author && <span>{author}</span>}
          <a href={url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 rounded text-ink-faint underline-offset-4 hover:text-ink hover:underline">
            Open on YouTube <ExternalLink className="size-3" aria-hidden /> <span className="sr-only">(opens in a new tab)</span>
          </a>
        </p>

        <Trail steps={steps} />

        <div className="mt-4 min-h-[3rem] text-[0.9375rem] text-ink-soft" aria-hidden={mode !== "watching"}>
          {mode === "watching" && <WatchingLine longWait={longWait} />}
        </div>
      </div>
    </header>
  );
}

function Trail({ steps }: { steps: TrailStep[] }) {
  return (
    <ol className="mt-6 flex flex-wrap gap-x-6 gap-y-2" aria-label="What Broadly is doing">
      {steps.map((s) => (
        <li key={s.key} className="inline-flex items-center gap-2 text-[0.8125rem]" aria-current={s.state === "active" ? "step" : undefined}>
          <span
            className={cn(
              "grid size-4 place-items-center rounded-full border-[1.5px] transition-all duration-500",
              s.state === "done" && "border-living bg-living text-paper",
              s.state === "active" && "border-living bg-living-wash",
              s.state === "todo" && "border-rule",
            )}
            aria-hidden
          >
            {s.state === "done" && <Check className="size-2.5" strokeWidth={4} />}
            {s.state === "active" && <span className="size-1.5 animate-breathe rounded-full bg-living" />}
          </span>
          <span className={cn("transition-colors duration-500", s.state === "todo" ? "text-ink-faint" : "text-ink")}>
            {s.label}
            <span className="sr-only">{s.state === "done" ? " — done" : s.state === "active" ? " — in progress" : " — not yet"}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function WatchingLine({ longWait }: { longWait: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % WATCHING_LINES.length), 4200);
    return () => clearInterval(t);
  }, []);
  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={i}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          {WATCHING_LINES[i]}
        </motion.p>
      </AnimatePresence>
      {longWait && <p className="mt-1 text-[0.8125rem] text-ink-faint">Longer videos take a minute or two. It’s watching the whole thing — worth the wait.</p>}
    </>
  );
}
