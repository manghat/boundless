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
 * Known Videos (ones Broadly has already watched closely, tried first) show in
 * their own group ahead of the fresh search, each with a bar of the whole video
 * marking the checked window. When the search was skipped the pocket says so,
 * never claims queries it didn't run, and offers to search anyway. Grouping is
 * display only: the ranking gives Known Videos no extra weight.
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

type FindBody = { refresh?: boolean; forceSearch?: boolean };

export function CandidateFinder({
  target,
  saved,
  onAttached,
}: {
  target: FinderTarget;
  saved: Pick<WorkspaceFind, "gapTargetHash" | "searchedFor" | "searchSkipped" | "candidates"> | undefined;
  /** Called once a candidate is attached; the host refreshes and its plan starts streaming. */
  onAttached: (attachmentId: string) => void;
}) {
  const reduce = useReducedMotion();
  const [started, setStarted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Status changes made here, ahead of the server's copy (streamed candidates carry none).
  const [statuses, setStatuses] = useState<Record<string, CandidateStatus>>({});
  const [previewing, setPreviewing] = useState<string | null>(null);
  const [lastFind, setLastFind] = useState<FindBody>({});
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

  // Two groups by source; within each, the existing ranking. A candidate saved before sources were recorded came from a search.
  const knownShown = shown.filter((c) => c.source === "common-ground");
  const webShown = shown.filter((c) => c.source !== "common-ground");
  const skipped = Boolean(streamed?.searchSkipped ?? fresh?.searchSkipped);

  const rows = (list: typeof shown, offset: number) =>
    list.length ? (
      <ul className="mt-2 divide-y divide-dusk/20">
        <AnimatePresence initial={false}>
          {list.map((c, i) => (
            <motion.li
              key={c.id}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1], delay: reduce ? 0 : (offset + i) * 0.06 }}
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
    ) : null;

  /** Run the finder: `refresh` looks again; `forceSearch` also searches the web when Known Videos alone would do. */
  const find = (body: FindBody) => {
    setLastFind(body);
    setError(null);
    setStarted(true);
    finder.submit(body);
  };

  if (!started && !fresh) {
    return (
      <div className="space-y-1.5">
        {stale ? <p className="text-small text-ink-faint">Broadly looked for an earlier version of this {target.noun}. Its target has moved since.</p> : null}
        <Button size="sm" variant="secondary" onClick={() => find({ refresh: stale })}>
          <Search className="size-3.5" aria-hidden />
          {stale ? "Look again for this" : "Find something for this"}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2.5" aria-live="polite" aria-busy={searching}>
      {searching && !shown.length ? (
        <div className="flex items-start gap-2 text-ui text-ink-soft">
          <Pulse className="mt-1.5" />
          <div className="min-w-0">
            <p>{checking.length ? `Watching ${checking.length === 1 ? "one video" : `${checking.length} videos`} for the part that ${target.noun === "gap" ? "closes this gap" : "teaches this"}…` : "Searching for videos that fit…"}</p>
            {checking.length ? (
              <ul className="mt-1 space-y-0.5">
                {checking.map((t) => (
                  <li key={t} className="truncate text-small text-ink-faint">
                    {t}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}

      {knownShown.length ? (
        <div className="rounded-md bg-living-wash/50 px-3 py-2.5">
          <p className="eyebrow text-living">From videos Broadly already knows</p>
          <p className="mt-0.5 text-small text-ink-soft">Broadly has watched these closely before, so it tried them first. Each was checked again for this {target.noun}.</p>
          {rows(knownShown, 0)}
        </div>
      ) : null}

      {webShown.length || (knownShown.length && !skipped) ? (
        <div className={cn(knownShown.length && "px-3")}>
          <p className="eyebrow">From a fresh search</p>
          <SearchedFor queries={searchedFor} />
          {rows(webShown, knownShown.length)}
        </div>
      ) : null}

      {skipped ? (
        <div className={cn(knownShown.length && "px-3")}>
          <p className="eyebrow">No fresh search</p>
          <p className="mt-0.5 text-small text-ink-soft">Broadly didn’t search the web this time: two videos it already knew passed the check.</p>
          <Button size="sm" variant="ghost" onClick={() => find({ forceSearch: true })} disabled={searching} className="-ml-2.5">
            <Search className="size-3" aria-hidden /> Search the web for this {target.noun} too
          </Button>
        </div>
      ) : null}

      {searching && shown.length ? (
        <p className="flex items-center gap-2 text-small text-ink-faint">
          <Pulse /> Still watching {checking.length > 1 ? "the others" : "one more"}…
        </p>
      ) : null}

      {finished && !shown.length ? (
        <div className="rounded-md bg-paper-raised/60 px-3 py-2.5">
          <p className="text-ui font-medium text-ink">Couldn’t find a good one yet. Here’s what to search for.</p>
          <p className="mt-1 text-ui leading-relaxed text-ink-soft">{target.resourceCriteria}</p>
          {searchedFor.length ? (
            <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-small">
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
            <Button size="sm" variant="secondary" onClick={() => find(lastFind)}>
              Try again
            </Button>
          }
        >
          {error}
        </ErrorNote>
      ) : null}

      {finished && !searching ? (
        <Button size="sm" variant="ghost" onClick={() => find({ refresh: true })} className="-ml-2.5">
          <RefreshCw className="size-3" aria-hidden /> Look again
        </Button>
      ) : null}
    </div>
  );
}

/** The queries a fresh search ran. Never shown for a search that didn't happen. */
function SearchedFor({ queries }: { queries: string[] }) {
  if (!queries.length) return null;
  return (
    <p className="mt-0.5 flex flex-wrap gap-x-3 gap-y-1 text-small text-ink-faint">
      Searched for{" "}
      {queries.map((q) => (
        <a key={q} href={`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`} target="_blank" rel="noreferrer" className="text-dusk underline-offset-4 hover:underline">
          “{q}”
        </a>
      ))}
    </p>
  );
}

/** A hairline of the whole video with the checked window marked; clicking it plays that part. */
function WindowBar({ window: w, length, onJump }: { window: ResourceCandidate["window"]; length: number; onJump: () => void }) {
  const pct = (t: number) => `${(Math.min(Math.max(t, 0), length) / length) * 100}%`;
  return (
    <button type="button" onClick={onJump} className="group mt-1.5 flex w-full items-center gap-2" aria-label={`Play ${clock(w.start)}–${clock(w.end)}`}>
      <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-rule-soft">
        <span className="absolute inset-y-0 rounded-full bg-living/70 transition-colors group-hover:bg-living" style={{ left: pct(w.start), width: `calc(${pct(w.end)} - ${pct(w.start)})` }} />
      </span>
      <span className="shrink-0 font-mono text-caption text-ink-faint">
        {clock(w.start)}–{clock(w.end)} of {clock(length)}
      </span>
    </button>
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
  candidate: ResourceCandidate & { alreadyIn?: string | null };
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
  // Broadly has watched a Known Video closely, so it can show where the part sits in the whole; a web result gets no bar.
  const isKnown = c.source === "common-ground";
  const length = isKnown ? c.resource.durationSeconds : null;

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
          <span className="absolute right-1 bottom-1 rounded bg-ink/80 px-1 font-mono text-label text-paper">{span}</span>
        </a>
        <div className="min-w-0">
          {verdict ? (
            <p className={cn("font-mono text-label uppercase tracking-[0.14em]", verdict.className)}>
              {verdict.words} <span className="text-ink-faint normal-case tracking-normal">· {CONFIDENCE_WORDS[c.confidence]}</span>
            </p>
          ) : null}
          <p className="display mt-0.5 text-body leading-snug">{c.headline}</p>
          <p className="mt-1 truncate text-small text-ink-soft">
            <span className="font-medium text-ink">{c.resource.title}</span>
            {c.resource.author ? <span className="text-ink-faint"> · {c.resource.author}</span> : null}
          </p>
          {length ? (
            <WindowBar window={c.window} length={length} onJump={() => onPreview(true)} />
          ) : (
            <p className="font-mono text-caption text-ink-faint">Watch {span}</p>
          )}
          {c.alreadyIn ? <p className="mt-0.5 text-small text-ink-faint">Already in “{c.alreadyIn}”.</p> : null}
          <Disclosure label="Why this one" className="mt-1">
            <div className="space-y-1 text-small leading-relaxed text-ink-soft">
              <p>{c.provenance}</p>
              <p className="text-ink-faint">
                {published(c.freshness.publishedAt)} — {PACE_WORDS[c.freshness.pace]}.{c.freshness.note ? ` ${c.freshness.note}` : ""}
              </p>
            </div>
          </Disclosure>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Button size="sm" variant="secondary" onClick={() => onPreview(!previewing)} aria-expanded={previewing} disabled={Boolean(busy)}>
              {previewing ? <X className="size-3" aria-hidden /> : <Play className="size-3" aria-hidden />}
              {previewing ? "Close" : isKnown ? `Jump to ${clock(c.window.start)}` : `Try ${span}`}
            </Button>
            <Button size="sm" onClick={() => act("attach")} disabled={Boolean(busy)}>
              <Plus className="size-3" aria-hidden />
              {busy === "attach" ? "Adding…" : `Add it for this ${noun}`}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => act("dismiss")} disabled={Boolean(busy)}>
              {busy === "dismiss" ? "Setting aside…" : "Not for me"}
            </Button>
          </div>
          {error ? (
            <p role="alert" className="mt-1.5 text-small text-danger">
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
              <p className="mt-1.5 text-small text-ink-faint">Plays {span}, then stops. Nothing is added until you say so.</p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
