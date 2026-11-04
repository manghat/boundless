"use client";
/**
 * Resources: what's attached to this outcome, how much of the worthwhile
 * part you've seen (a ring and a phrase — never a score), and detach.
 */
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, RefreshCw, Unlink } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatTime } from "@/lib/learning/map";
import { AddResourceForm } from "./add-resource";
import { youtubeSearchFor } from "./find-to-watch";
import { coverageWords, foundByBroadly, friendlyError, STAGE_LABELS, stagesOf } from "./derive";
import type { AttachmentEntry } from "./types";
import { CoverageRing, Pulse, SectionHeader } from "./ui";
import { SectionHead } from "@/components/ui/section-head";

export function ResourcesSection({
  entries,
  outcomeId,
  searchFor = null,
  onAttached,
  onDetached,
  onRefresh,
  onRetry,
}: {
  entries: AttachmentEntry[];
  outcomeId: string;
  /** Set after Find something to watch: the outcome, to seed a search for a video. */
  searchFor?: string | null;
  onAttached: (attachmentId: string) => void;
  onDetached: (attachmentId: string) => void;
  onRefresh: (attachmentId: string) => void;
  onRetry: (attachmentId: string) => void;
}) {
  const attachedIds = entries.map((e) => e.attachment.resource.id);

  return (
    <section id="resources" aria-labelledby="resources-title" className="scroll-mt-24">
      <SectionHeader
        id="resources-title"
        title="What you’re learning from"
        lede="Every resource you add joins the same map. The map evolves; it isn’t replaced."
      />

      {entries.length === 0 ? (
        <p className="mt-4 text-ui leading-relaxed text-ink-soft">
          Nothing attached right now. Detaching never deletes a video from your desk — paste one below to give this outcome something to work with.
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-rule-soft">
          {entries.map((entry) => (
            <ResourceRow
              key={entry.attachment.id}
              entry={entry}
              outcomeId={outcomeId}
              onDetached={onDetached}
              onRefresh={() => onRefresh(entry.attachment.id)}
              onRetry={() => onRetry(entry.attachment.id)}
            />
          ))}
        </ul>
      )}

      <div className="mt-5">
        <SectionHead label="Add another resource" className="mb-2.5" />
        <AddResourceForm outcomeId={outcomeId} attachedResourceIds={attachedIds} onAttached={onAttached} />
        {searchFor ? (
          <p className="mt-2 text-small text-ink-soft">
            Nothing in mind?{" "}
            <a href={youtubeSearchFor(searchFor)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-ink underline underline-offset-2">
              Search YouTube for this outcome <ArrowUpRight className="size-3" aria-hidden />
            </a>
            , then paste the link here. It joins this same outcome.
          </p>
        ) : null}
      </div>
    </section>
  );
}

function ResourceRow({
  entry,
  outcomeId,
  onDetached,
  onRefresh,
  onRetry,
}: {
  entry: AttachmentEntry;
  outcomeId: string;
  onDetached: (attachmentId: string) => void;
  onRefresh: () => void;
  onRetry: () => void;
}) {
  const { attachment, run, stale, view, seen } = entry;
  const r = attachment.resource;
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reduce = useReducedMotion();

  const working = run && run.status !== "error" && run.status !== "saving";
  const activeStage = working && run.status === "planning" ? stagesOf(run.plan, false).find((s) => s.state === "active") : null;
  const hasPlan = Boolean(attachment.plan) && !working;
  const resumeAt = attachment.lastPositionSeconds > 5 ? attachment.lastPositionSeconds : null;
  const words = coverageWords(seen);

  async function detach() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/attachments/${attachment.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "That didn't detach.");
      }
      onDetached(attachment.id);
    } catch (err) {
      setError(friendlyError(err, "That didn't detach. Nothing changed."));
      setBusy(false);
    }
  }

  return (
    <motion.li
      layout={reduce ? false : "position"}
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3 gap-y-2.5 py-3.5"
    >
      <div className="relative aspect-video self-start overflow-hidden rounded-md bg-paper-deep ring-1 ring-rule-soft">
        {r.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={r.thumbnailUrl} alt="" loading="lazy" className="size-full object-cover" />
        ) : null}
        {r.durationSeconds ? (
          <span className="absolute bottom-1 right-1 rounded-sm bg-ink/80 px-1 font-mono text-label text-paper">{formatTime(r.durationSeconds)}</span>
        ) : null}
      </div>

      <div className="min-w-0">
        <p className="line-clamp-2 text-ui font-medium leading-snug">{r.title}</p>
        {r.author ? <p className="truncate text-caption text-ink-faint">{r.author}</p> : null}
        {foundByBroadly(attachment) ? <p className="text-caption text-ink-faint">Found by Broadly</p> : null}

        <div className="mt-2 text-small" aria-live="polite">
          {working ? (
            <div className="space-y-1.5">
              <p className="flex items-center gap-2 text-ink-soft">
                <Pulse />
                {run.status === "reading" ? "Reading the video…" : `${activeStage ? STAGE_LABELS[activeStage.key] : "Planning for your outcome"}…`}
              </p>
              {run.status === "reading" && run.understanding?.oneLiner ? (
                <p className="display-italic text-ui leading-snug text-ink-soft">{run.understanding.oneLiner}</p>
              ) : null}
            </div>
          ) : run?.status === "error" ? (
            <div className="space-y-2">
              <p className="text-danger">{run.error ?? "That didn't finish."}</p>
              <Button size="sm" variant="secondary" onClick={onRetry}>
                <RefreshCw className="size-3.5" aria-hidden /> Try again
              </Button>
            </div>
          ) : run?.status === "saving" ? (
            <p className="flex items-center gap-2 text-ink-soft">
              <Pulse /> Saving your plan…
            </p>
          ) : hasPlan ? (
            <div className="flex items-center gap-2">
              <CoverageRing fraction={seen} label={words} size={24} />
              <div>
                <p className="font-medium text-ink">{words}</p>
                <p className="text-caption text-ink-faint">of what’s worth your time here</p>
              </div>
            </div>
          ) : (
            <p className="text-ink-faint">Waiting for a plan.</p>
          )}
        </div>

        {stale && !working ? (
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-ember-deep">
            Planned for your earlier wording.
            <button type="button" onClick={onRefresh} className="font-medium underline underline-offset-4 hover:no-underline">
              Refresh for your new wording
            </button>
          </p>
        ) : null}
      </div>

      <div className="col-span-2 flex flex-wrap items-center justify-between gap-2">
        {hasPlan ? (
          <Link
            href={`/o/${outcomeId}/watch/${attachment.id}${resumeAt ? `?t=${resumeAt}` : ""}`}
            className={buttonClass()}
          >
            {resumeAt ? `Continue at ${formatTime(resumeAt)}` : view.segments.length ? "Start watching" : "Open"}
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        ) : (
          <span />
        )}

        <AnimatePresence mode="wait" initial={false}>
          {confirming ? (
            <motion.div
              key="confirm"
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <p className="text-ui leading-snug text-ink-soft">
                Detach it from this outcome? The map keeps what it learned, and the video stays on your desk.
              </p>
              <div className="mt-2 flex gap-2">
                <Button size="sm" variant="secondary" disabled={busy} onClick={detach}>
                  {busy ? "Detaching…" : "Detach"}
                </Button>
                <Button size="sm" variant="ghost" disabled={busy} onClick={() => setConfirming(false)}>
                  Keep it
                </Button>
              </div>
              {error ? (
                <p role="alert" className="mt-2 text-ui text-danger">
                  {error}
                </p>
              ) : null}
            </motion.div>
          ) : (
            <motion.button
              key="detach"
              type="button"
              exit={{ opacity: 0 }}
              onClick={() => setConfirming(true)}
              className={cn("inline-flex items-center gap-1.5 rounded-md text-small text-ink-faint transition-colors hover:text-ink")}
              aria-label={`Detach ${r.title}`}
            >
              <Unlink className="size-3.5" aria-hidden /> Detach
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.li>
  );
}
