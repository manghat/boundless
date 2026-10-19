"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ExternalLink, FastForward, RotateCw, VideoOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PlayerError, PlayerStatus } from "./use-youtube-player";

/**
 * The big, rounded video. The YouTube iframe is mounted into `containerRef`
 * by useYouTubePlayer; around it we draw a calm poster while it loads, a
 * recoverable error if it can't play, and a gentle "skip ahead" pill.
 */
export function VideoStage({
  containerRef,
  status,
  error,
  thumbnailUrl,
  title,
  watchUrl,
  onRetry,
  skip,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
  status: PlayerStatus;
  error: PlayerError | null;
  thumbnailUrl: string | null;
  title: string;
  watchUrl: string;
  onRetry: () => void;
  /** Offered while inside a skippable stretch. Phones get the rail's notice instead, so the pill never covers the player. */
  skip: { label: string; onSkip: () => void; onStay: () => void } | null;
}) {
  const reduce = useReducedMotion();
  return (
    <div className="relative aspect-video overflow-hidden rounded-[var(--radius-card)] bg-ink dark:bg-black">
      <div ref={containerRef} className="absolute inset-0 [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:size-full" />

      <AnimatePresence>
        {status === "loading" && (
          <motion.div
            key="poster"
            className="absolute inset-0 grid place-items-center overflow-hidden"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          >
            {thumbnailUrl && (
              <img src={thumbnailUrl} alt="" className="absolute inset-0 size-full scale-105 object-cover opacity-60 blur-[3px]" />
            )}
            <div className="absolute inset-0 bg-ink/40" />
            <div className="shimmer absolute inset-0 opacity-40" />
            <p className="relative rounded-full bg-ink/70 px-4 py-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-paper/90">
              Getting the player ready
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {status === "error" && (
        <div role="alert" className="absolute inset-0 grid place-items-center bg-paper-sunk px-6 text-center">
          <div className="max-w-sm">
            <VideoOff className="mx-auto size-8 text-ink-faint" aria-hidden />
            <p className="display mt-3 text-[1.125rem]">This one won’t play here.</p>
            <p className="mt-2 text-sm text-ink-soft">
              {error?.message ?? "YouTube couldn't play this video."} Your ribbon and guidance below still work — they just can’t follow along.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {error?.kind === "unreachable" && (
                <Button size="sm" onClick={onRetry}>
                  <RotateCw className="size-3.5" aria-hidden /> Try again
                </Button>
              )}
              <a
                href={watchUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-rule bg-paper-raised px-3 text-[0.8125rem] font-medium transition-colors hover:border-ink-faint"
              >
                Watch “{title.length > 28 ? `${title.slice(0, 27)}…` : title}” on YouTube <ExternalLink className="size-3.5" aria-hidden />
              </a>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {skip && status === "ready" && (
          <motion.div
            key="skip"
            className="absolute right-3 bottom-16 z-10 hidden items-center sm:flex gap-1 rounded-full bg-ink/90 p-1 pl-1.5 text-paper shadow-float sm:right-4 sm:bottom-[4.5rem]"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
          >
            <button
              type="button"
              onClick={skip.onSkip}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-paper px-3 text-[0.8125rem] font-medium text-ink transition-transform hover:scale-[1.03] active:scale-95"
            >
              <FastForward className="size-3.5" aria-hidden />
              {skip.label}
            </button>
            <button
              type="button"
              onClick={skip.onStay}
              className="inline-flex h-8 items-center rounded-full px-3 text-[0.8125rem] text-paper/80 transition-colors hover:text-paper"
            >
              I’ll watch it
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
