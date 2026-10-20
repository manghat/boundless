"use client";
/**
 * The Gap-Closing Finder inside one Exploration Pocket. One tap searches,
 * pre-watches a few videos for the stretch that closes this gap, and lets
 * the ones that pass rise in, best first. Nothing that failed the check is
 * ever shown; when nothing passes, it says so and hands over the search.
 *
 * Results are persisted per gap, so reopening the pocket shows them again
 * without searching — until a re-plan moves the gap's target.
 *
 * Each candidate can be tried in place (just its window plays, nothing is
 * attached), added for this gap, or set aside for good with "Not for me".
 *
 * A Repair Activity with nothing attached that teaches its idea uses the same
 * finder, aimed at the idea instead of a gap.
 */
import { useState } from "react";
import { useObject } from "@ai-sdk/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Play, Plus, RefreshCw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { clock, finderResult, gapTargetHash, visibleCandidates, windowUrl, type FinderResult } from "@/lib/learning/finder";
import { resourceCandidate, type CandidateStatus, type ResourceCandidate, type TopicPace } from "@/lib/learning/schemas";
import { postJson } from "./add-resource";
import { CONFIDENCE_WORDS, friendlyError } from "./derive";
import type { PocketGap } from "./gaps-section";
import type { WorkspaceFind } from "./types";
import { Disclosure, ErrorNote, Pulse } from "./ui";

const VERDICT_CLASS = { closes: "text-living", partly: "text-ember-deep" } as const;

/** What the finder works on: a gap in a plan, or the idea a repair revises. */
export type FinderTarget = {
  /** Where to stream a run from. */
  api: string;
  /** Fingerprint of the current target; a saved run made for another one is stale. */
  hash: string;
  /** Shown as the honest fallback when nothing passes. */
  resourceCriteria: string;
  noun: "gap" | "idea";
};

export function gapFinderTarget(gap: PocketGap & { closureTarget: string; resourceCriteria: string }): FinderTarget {
  return { api: `/api/attachments/${gap.attachmentId}/gaps/${gap.id}/candidates`, hash: gapTargetHash(gap), resourceCriteria: gap.resourceCriteria, noun: "gap" };
}

const PACE_WORDS: Record<TopicPace, string> = {
  settled: "a settled topic, so age matters little",
  evolving: "a topic that shifts now and then",
  "fast-moving": "a fast-moving topic — check it against today’s docs",
};

function published(iso: string | null) {
  if (!iso) return "Publish date unknown";
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? "Publish date unknown" : `Published ${d.toLocaleDateString("en", { month: "short", year: "numeric", timeZone: "UTC" })}`;
}

/** Elements of a streamed candidate list that have fully arrived. */
function arrived(list: unknown): ResourceCandidate[] {
  if (!Array.isArray(list)) return [];
  return list.flatMap((c) => {
    const r = resourceCandidate.safeParse(c);
    return r.success ? [r.data] : [];
  });
}

/** A small embed that plays only the window: it starts at the window and YouTube stops it at the end. */
export function previewSrc(c: Pick<ResourceCandidate, "resource" | "window">): string {
  const q = new URLSearchParams({
    start: String(Math.floor(c.window.start)),
    end: String(Math.ceil(c.window.end)),
    autoplay: "1",
    rel: "0",
    playsinline: "1",
  });
  return `https://www.youtube-nocookie.com/embed/${c.resource.externalId}?${q}`;
}

export function CandidateFinder({
  target,
  saved,
  onAttached,
}: {
  target: FinderTarget;
  saved: Pick<WorkspaceFind, "gapTargetHash" | "searchedFor" | "candidates"> | undefined;
  /** Called once a candidate is attached; the host refreshes and its plan starts streaming. */
  onAttached: (attachmentId: string) => void;
}) {
  const reduce = useReducedMotion();
  const [started, setStarted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Status changes made here, ahead of the server's copy (streamed candidates carry none).
  const [statuses, setStatuses] = useState<Record<string, CandidateStatus>>({});
  const [previewing, setPreviewing] = useState<string | null>(null);
  const finder = useObject({
    api: target.api,
    schema: finderResult,
    onError: (err) => setError(friendlyError(err, "Broadly lost the thread while looking. Try again.")),
  });

  const stale = Boolean(saved) && saved!.gapTargetHash !== target.hash;
  const fresh = saved && !stale ? saved : undefined;
  const streamed = started ? (finder.object as Partial<FinderResult> | undefined) : undefined;
  const searching = started && finder.isLoading;

  const all = (streamed ? arrived(streamed.candidates).map((c) => ({ ...c, status: "offered" as CandidateStatus })) : (fresh?.candidates ?? [])).map((c) => ({
    ...c,
    status: statuses[c.id] ?? c.status,
  }));
  const shown = visibleCandidates(all);
  const searchedFor = (streamed?.searchedFor ?? fresh?.searchedFor ?? []).filter((q): q is string => typeof q === "string");
  const checking = (streamed?.checking ?? []).flatMap((v) => (v?.title ? [v.title] : []));
  const finished = started ? !finder.isLoading && !error && Boolean(streamed) : Boolean(fresh);

  const find = (refresh: boolean) => {
    setError(null);
    setStarted(true);
    finder.submit({ refresh });
  };

  if (!started && !fresh) {
    return (
      <div className="space-y-1.5">
        {stale ? <p className="text-[0.75rem] text-ink-faint">Broadly looked for an earlier version of this {target.noun}. Its target has moved since.</p> : null}
        <Button size="sm" variant="secondary" onClick={() => find(stale)}>
          <Search className="size-3.5" aria-hidden />
          {stale ? "Look again for this" : "Find something for this"}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2.5" aria-live="polite" aria-busy={searching}>
      {searching && !shown.length ? (
        <div className="flex items-start gap-2 text-[0.8125rem] text-ink-soft">
          <Pulse className="mt-1.5" />
          <div className="min-w-0">
            <p>{checking.length ? `Watching ${checking.length === 1 ? "one video" : `${checking.length} videos`} for the part that ${target.noun === "gap" ? "closes this gap" : "teaches this"}…` : "Searching for videos that fit…"}</p>
            {checking.length ? (
              <ul className="mt-1 space-y-0.5">
                {checking.map((t) => (
                  <li key={t} className="truncate text-[0.75rem] text-ink-faint">
                    {t}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}

      {shown.length ? (
        <ul className="divide-y divide-dusk/20 border-t border-dusk/20">
          <AnimatePresence initial={false}>
            {shown.map((c, i) => (
              <motion.li
                key={c.id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1], delay: reduce ? 0 : i * 0.06 }}
                className="py-3"
              >
                <CandidateRow
                  candidate={c}
                  previewing={previewing === c.id}
                  onPreview={(on) => setPreviewing(on ? c.id : null)}
                  onStatus={(status) => setStatuses((s) => ({ ...s, [c.id]: status }))}
                  onAttached={onAttached}
                  noun={target.noun}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : null}

      {searching && shown.length ? (
        <p className="flex items-center gap-2 text-[0.75rem] text-ink-faint">
          <Pulse /> Still watching {checking.length > 1 ? "the others" : "one more"}…
        </p>
      ) : null}

      {finished && !shown.length ? (
        <div className="rounded-md bg-paper-raised/60 px-3 py-2.5">
          <p className="text-[0.8125rem] font-medium text-ink">Couldn’t find a good one yet. Here’s what to search for.</p>
          <p className="mt-1 text-[0.8125rem] leading-relaxed text-ink-soft">{target.resourceCriteria}</p>
          {searchedFor.length ? (
            <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[0.75rem]">
              {searchedFor.map((q) => (
                <a
                  key={q}
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-dusk underline-offset-4 hover:underline"
                >
                  “{q}”
                </a>
              ))}
            </p>
          ) : null}
        </div>
      ) : null}

      {error ? (
        <ErrorNote
          title="That search didn’t finish."
          action={
            <Button size="sm" variant="secondary" onClick={() => find(false)}>
              Try again
            </Button>
          }
        >
          {error}
        </ErrorNote>
      ) : null}

      {finished && !searching ? (
        <Button size="sm" variant="quiet" onClick={() => find(true)} className="px-0">
          <RefreshCw className="size-3" aria-hidden /> Look again
        </Button>
      ) : null}
    </div>
  );
}

function CandidateRow({
  candidate: c,
  previewing,
  onPreview,
  onStatus,
  onAttached,
  noun,
}: {
  candidate: ResourceCandidate;
  noun: FinderTarget["noun"];
  previewing: boolean;
  onPreview: (on: boolean) => void;
  onStatus: (status: CandidateStatus) => void;
  onAttached: (attachmentId: string) => void;
}) {
  const reduce = useReducedMotion();
  const [busy, setBusy] = useState<"attach" | "dismiss" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const verdict =
    c.verdict === "no"
      ? null
      : { words: c.verdict === "closes" ? (noun === "gap" ? "Closes this gap" : "Teaches this well") : "Gets you partway", className: VERDICT_CLASS[c.verdict] };
  const span = `${clock(c.window.start)}–${clock(c.window.end)}`;

  const act = async (action: "attach" | "dismiss") => {
    setBusy(action);
    setError(null);
    try {
      if (action === "attach") {
        const { attachment } = await postJson<{ attachment: { id: string } }>(`/api/candidates/${c.id}/attach`, {});
        onPreview(false);
        onStatus("attached");
        onAttached(attachment.id);
      } else {
        await postJson(`/api/candidates/${c.id}/dismiss`, {});
        onPreview(false);
        onStatus("dismissed");
      }
    } catch (err) {
      setError(friendlyError(err));
      setBusy(null);
    }
  };

  return (
    <div>
      <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3">
        <a href={windowUrl(c)} target="_blank" rel="noreferrer" className="group relative block self-start overflow-hidden rounded-md" aria-label={`Open ${c.resource.title} at ${clock(c.window.start)} on YouTube`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.resource.thumbnailUrl} alt="" loading="lazy" className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          <span className="absolute right-1 bottom-1 rounded bg-ink/80 px-1 font-mono text-[0.5625rem] text-paper">{span}</span>
        </a>
        <div className="min-w-0">
          {verdict ? (
            <p className={cn("font-mono text-[0.5625rem] uppercase tracking-[0.14em]", verdict.className)}>
              {verdict.words} <span className="text-ink-faint normal-case tracking-normal">· {CONFIDENCE_WORDS[c.confidence]}</span>
            </p>
          ) : null}
          <p className="display mt-0.5 text-[0.9375rem] leading-snug">{c.headline}</p>
          <p className="mt-1 truncate text-[0.75rem] text-ink-soft">
            <span className="font-medium text-ink">{c.resource.title}</span>
            {c.resource.author ? <span className="text-ink-faint"> · {c.resource.author}</span> : null}
          </p>
          <p className="font-mono text-[0.6875rem] text-ink-faint">Watch {span}</p>
          <Disclosure label="Why this one" className="mt-1">
            <div className="space-y-1 text-[0.75rem] leading-relaxed text-ink-soft">
              <p>{c.provenance}</p>
              <p className="text-ink-faint">
                {published(c.freshness.publishedAt)} — {PACE_WORDS[c.freshness.pace]}.{c.freshness.note ? ` ${c.freshness.note}` : ""}
              </p>
            </div>
          </Disclosure>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Button size="sm" variant="secondary" onClick={() => onPreview(!previewing)} aria-expanded={previewing} disabled={Boolean(busy)}>
              {previewing ? <X className="size-3" aria-hidden /> : <Play className="size-3" aria-hidden />}
              {previewing ? "Close" : `Try ${span}`}
            </Button>
            <Button size="sm" onClick={() => act("attach")} disabled={Boolean(busy)}>
              <Plus className="size-3" aria-hidden />
              {busy === "attach" ? "Adding…" : `Add it for this ${noun}`}
            </Button>
            <Button size="sm" variant="quiet" onClick={() => act("dismiss")} disabled={Boolean(busy)}>
              {busy === "dismiss" ? "Setting aside…" : "Not for me"}
            </Button>
          </div>
          {error ? (
            <p role="alert" className="mt-1.5 text-[0.75rem] text-danger">
              {error}
            </p>
          ) : null}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {previewing ? (
          <motion.div
            key="preview"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-3">
              <div className="aspect-video overflow-hidden rounded-md bg-ink/90">
                <iframe
                  src={previewSrc(c)}
                  title={`Preview of ${c.resource.title}, ${span}`}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="size-full"
                />
              </div>
              <p className="mt-1.5 text-[0.75rem] text-ink-faint">Plays {span}, then stops. Nothing is added until you say so.</p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
