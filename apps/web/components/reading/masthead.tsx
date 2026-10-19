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
    <header className="grid items-start gap-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-paper-deep ring-1 ring-rule-soft">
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
            {["top-2 left-2 border-t-[1.5px] border-l-[1.5px]", "top-2 right-2 border-t-[1.5px] border-r-[1.5px]", "bottom-2 left-2 border-b-[1.5px] border-l-[1.5px]", "right-2 bottom-2 border-r-[1.5px] border-b-[1.5px]"].map((c) => (
              <span key={c} className={cn("absolute size-3 animate-breathe rounded-[2px] border-paper/90", c)} aria-hidden />
            ))}
            <span className="absolute bottom-2 left-6 inline-flex items-center gap-1.5 rounded bg-ink/70 px-1.5 py-0.5 text-[0.625rem] font-medium text-paper backdrop-blur-sm">
              <span className="size-1.5 animate-breathe rounded-full bg-living-bright" aria-hidden /> Watching with you in mind
            </span>
          </>
        )}
        {mode === "done" && (
          <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded bg-paper-raised/95 px-1.5 py-0.5 text-[0.625rem] font-medium text-living">
            <Check className="size-3" strokeWidth={3} aria-hidden /> Read
          </span>
        )}
      </div>

      <div className="min-w-0">
        <p className="eyebrow">Reading room{lengthLabel ? ` · ${lengthLabel}` : ""}</p>
        <h1 className="display mt-1.5 text-[clamp(1.25rem,2.2vw,1.5rem)] leading-snug font-medium">{title}</h1>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 text-[0.75rem] text-ink-soft">
          {author && <span>{author}</span>}
          <a href={url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 rounded text-ink-faint underline-offset-4 hover:text-ink hover:underline">
            Open on YouTube <ExternalLink className="size-3" aria-hidden /> <span className="sr-only">(opens in a new tab)</span>
          </a>
        </p>

        <Trail steps={steps} />

        {mode === "watching" && (
          <div className="mt-2 min-h-[2.5rem] text-[0.8125rem] text-ink-soft">
            <WatchingLine longWait={longWait} />
          </div>
        )}
      </div>
    </header>
  );
}

function Trail({ steps }: { steps: TrailStep[] }) {
  return (
    <ol className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5" aria-label="What Broadly is doing">
      {steps.map((s) => (
        <li key={s.key} className="inline-flex items-center gap-1.5 text-[0.75rem]" aria-current={s.state === "active" ? "step" : undefined}>
          <span
            className={cn(
              "grid size-3.5 place-items-center rounded-full border-[1.5px] transition-all duration-500",
              s.state === "done" && "border-living bg-living text-paper",
              s.state === "active" && "border-living bg-living-wash",
              s.state === "todo" && "border-rule",
            )}
            aria-hidden
          >
            {s.state === "done" && <Check className="size-2" strokeWidth={4} />}
            {s.state === "active" && <span className="size-1 animate-breathe rounded-full bg-living" />}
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
      {longWait && <p className="mt-1 text-[0.75rem] text-ink-faint">Longer videos take a minute or two. It’s watching the whole thing — worth the wait.</p>}
    </>
  );
}
