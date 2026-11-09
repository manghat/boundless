/**
 * The Gap-Closing Finder's pure logic: which gaps it can work on, how a gap's
 * target is fingerprinted (so cached candidates go stale when a re-plan moves
 * the target), turning search text into video ids, turning a check into a
 * Resource Candidate, and ranking what passes. No IO — all of it is tested.
 */
import { z } from "zod";
import { resourceCandidate, type CandidateCheck, type CandidateStatus, type ConfidenceSignal, type LearningGap, type ResourceCandidate } from "./schemas";
import { parseYouTubeId } from "./youtube";

/** How many search hits get a focused check. */
export const CHECK_LIMIT = 4;
/** How many candidates a pocket shows at once. */
export const SHOW_LIMIT = 2;
/** Longer videos aren't worth a quick check: the window would be a needle in a haystack. */
export const MAX_CHECK_SECONDS = 75 * 60;

type GapTarget = Pick<LearningGap, "closureTarget" | "resourceCriteria">;

/** The finder only runs where a resource is what would help. */
export function canFind(gap: Partial<GapTarget>): boolean {
  return Boolean(gap.closureTarget?.trim() && gap.resourceCriteria?.trim());
}

const normalise = (s: string | null | undefined) => (s ?? "").toLowerCase().replace(/\s+/g, " ").trim();

/** Fingerprint of what would close a gap. Rewording whitespace or case doesn't change it. */
export function gapTargetHash(gap: GapTarget): string {
  const text = `${normalise(gap.closureTarget)}\u0000${normalise(gap.resourceCriteria)}`;
  // FNV-1a, 32-bit. Collisions only cost a missed cache invalidation.
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

/** Candidates found for a target the gap no longer has. */
export function isStale(foundForHash: string, gap: GapTarget): boolean {
  return foundForHash !== gapTargetHash(gap);
}

const YOUTUBE_URL = /(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?[^\s)\]"'<>]*v=|embed\/|shorts\/|live\/)|youtu\.be\/)[\w-]{11}[^\s)\]"'<>]*/g;

/** Every distinct YouTube video id mentioned in a piece of text, in order. */
export function youTubeIdsIn(text: string): string[] {
  const ids: string[] = [];
  for (const m of text.matchAll(YOUTUBE_URL)) {
    const id = parseYouTubeId(m[0]);
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

/**
 * Search grounding reports its raw queries ("site:youtube.com statquest…",
 * sometimes a bare URL). Learners get them back as plain words they could
 * type themselves.
 */
export function plainQueries(queries: readonly string[]): string[] {
  const out: string[] = [];
  for (const q of queries) {
    const plain = q
      .replace(/\bsite:?\s*(?:www\.)?youtube(?:\.|\s)com\b/gi, "")
      .replace(/\byoutube\b/gi, "")
      .replace(/["“”]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!plain || /https?:|www\.|\.com\b/i.test(plain)) continue;
    if (!out.some((o) => o.toLowerCase() === plain.toLowerCase())) out.push(plain);
  }
  return out;
}

/** The hits worth checking: not already attached, not already turned down, up to the limit. */
export function pickToCheck(ids: string[], exclude: Iterable<string>, limit = CHECK_LIMIT): string[] {
  const skip = new Set(exclude);
  return ids.filter((id) => !skip.has(id)).slice(0, limit);
}

export type FoundVideo = ResourceCandidate["resource"] & { publishedAt: string | null };

/**
 * A check becomes a candidate only when it says the video helps and points at
 * a real stretch of it. The window is clamped to the video's length.
 */
export function toCandidate(id: string, video: FoundVideo, check: CandidateCheck): ResourceCandidate | null {
  if (check.verdict === "no") return null;
  const length = video.durationSeconds ?? Number.POSITIVE_INFINITY;
  const start = Math.max(0, Math.round(check.start));
  const end = Math.min(length, Math.round(check.end));
  if (!Number.isFinite(start) || !Number.isFinite(end) || end - start < 15) return null;
  const { publishedAt, ...resource } = video;
  return {
    id,
    resource,
    verdict: check.verdict,
    window: { start, end },
    headline: check.headline.trim(),
    provenance: check.provenance.trim(),
    freshness: { publishedAt, pace: check.pace, note: check.freshnessNote?.trim() || null },
    confidence: check.confidence,
  };
}

/** What a go-deeper candidate says when its video was never checked (the call failed, or it's too long to check). */
export const UNCHECKED_HEADLINE = "I couldn't check this video.";

/** Where a go-deeper video is aimed: the stop it takes further. */
export type RouteFocus = NonNullable<ResourceCandidate["routeFocus"]>;

/**
 * A go-deeper video as a Resource Candidate, whatever its check said: unlike
 * the finder's, a learner may add one the check turned down, and then the
 * whole video is the window. `check` is null when it couldn't be checked.
 */
export function routeCandidate(id: string, video: FoundVideo, check: CandidateCheck | null, routeFocus: RouteFocus): ResourceCandidate {
  const checked = check && toCandidate(id, video, check);
  if (checked) return { ...checked, routeFocus };
  const { publishedAt, ...resource } = video;
  return {
    id,
    resource,
    verdict: check?.verdict ?? "no",
    window: { start: 0, end: video.durationSeconds ?? MAX_CHECK_SECONDS },
    headline: check?.headline.trim() || UNCHECKED_HEADLINE,
    provenance: check?.provenance.trim() || "Picked from the pages found for this stop.",
    freshness: { publishedAt, pace: check?.pace ?? "settled", note: check?.freshnessNote?.trim() || null },
    confidence: check?.confidence ?? "tentative",
    routeFocus,
  };
}

const VERDICT_ORDER = { closes: 0, partly: 1, no: 2 } as const;
const CONFIDENCE_ORDER: Record<ConfidenceSignal, number> = { confident: 0, "fairly-sure": 1, tentative: 2 };

/** Best first: closes before partly, then surer before less sure, then shorter windows. Stable otherwise. */
export function rankCandidates<T extends Pick<ResourceCandidate, "verdict" | "confidence" | "window">>(list: readonly T[]): T[] {
  return list
    .map((c, i) => ({ c, i }))
    .sort(
      (a, b) =>
        VERDICT_ORDER[a.c.verdict] - VERDICT_ORDER[b.c.verdict] ||
        CONFIDENCE_ORDER[a.c.confidence] - CONFIDENCE_ORDER[b.c.confidence] ||
        a.c.window.end - a.c.window.start - (b.c.window.end - b.c.window.start) ||
        a.i - b.i,
    )
    .map(({ c }) => c);
}

/** A saved run's candidates, best first. Rows are saved in check-finish order, not ranked. */
export function savedCandidates(rows: readonly { candidate: ResourceCandidate; status: CandidateStatus }[]) {
  return rankCandidates(rows.map((r) => ({ ...r.candidate, status: r.status })));
}

/** What a pocket shows: the best offered candidates, at most SHOW_LIMIT. */
export function visibleCandidates<T extends Pick<ResourceCandidate, "verdict" | "confidence" | "window"> & { status?: CandidateStatus }>(
  list: readonly T[],
): T[] {
  return rankCandidates(list.filter((c) => (c.status ?? "offered") === "offered" && c.verdict !== "no")).slice(0, SHOW_LIMIT);
}

/** 190 → "3:10", 3725 → "1:02:05". The way a video player writes it. */
export function clock(seconds: number): string {
  const t = Math.max(0, Math.floor(seconds));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = String(t % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/** A link that opens the video at the start of its window. */
export function windowUrl(c: Pick<ResourceCandidate, "resource" | "window">): string {
  return `https://www.youtube.com/watch?v=${c.resource.externalId}&t=${Math.round(c.window.start)}s`;
}

// ---------------------------------------------------------------------------
// The run: Known Videos first, then the web search only to fill.
// ---------------------------------------------------------------------------

/** Of the CHECK_LIMIT checks, at most this many go to Known Videos. */
export const KNOWN_LIMIT = 2;

/** Where a candidate's video came from. */
export type CandidateSource = NonNullable<ResourceCandidate["source"]>;
export type KnownMatch = NonNullable<ResourceCandidate["match"]>;

/** A video Broadly has already understood, tried first because a concept it teaches matches the gap (directly or through its Common Idea). */
export type KnownVideo = FoundVideo & { match: KnownMatch };

/** One Known Video check, as the run remembers it: a failure is skipped on later runs for the same target hash. */
export type KnownCheck = KnownMatch & { externalId: string; passed: boolean };

/**
 * The search is skipped only when KNOWN_LIMIT Known Videos were checked, all
 * passed, and at least one closes the gap. Returns null while it can't yet tell.
 */
export function needsSearch(checking: number, results: readonly { passed: boolean; verdict: ResourceCandidate["verdict"] | null }[], forceSearch = false): boolean | null {
  if (forceSearch || checking < KNOWN_LIMIT) return true;
  if (results.some((r) => !r.passed)) return true;
  if (results.length < checking) return null;
  return !results.some((r) => r.verdict === "closes");
}

// ---------------------------------------------------------------------------
// The stream: one JSON object, written in order so `useObject` can render it
// at every moment — what was searched, what is being watched, what passed.
// ---------------------------------------------------------------------------

export const finderResult = z.object({
  searchedFor: z.array(z.string()),
  /** True when the web search was skipped because two Known Videos passed and one closes. Absent on older runs. */
  searchSkipped: z.boolean().optional(),
  checking: z.array(z.object({ externalId: z.string(), title: z.string(), source: z.enum(["common-ground", "search"]).optional() })),
  candidates: z.array(resourceCandidate),
});
export type FinderResult = z.infer<typeof finderResult>;

export const finderJson = {
  open: (searchedFor: string[], checking: FinderResult["checking"], searchSkipped = false) =>
    `{"searchedFor":${JSON.stringify(searchedFor)},"searchSkipped":${searchSkipped},"checking":${JSON.stringify(checking)},"candidates":[`,
  candidate: (c: ResourceCandidate, first: boolean) => `${first ? "" : ","}${JSON.stringify(c)}`,
  close: () => "]}",
};

/** Where a run is saved as it goes. `open` returns the run's id. */
export type FindStore = {
  open: (run: { searchedFor: string[]; checked: number; model: string; searchSkipped: boolean }) => Promise<string>;
  add: (findId: string, candidate: ResourceCandidate) => Promise<void>;
  /** `known` is every Known Video the run checked and whether it passed. */
  finish: (findId: string, candidates: ResourceCandidate[], known: KnownCheck[]) => Promise<void>;
};

/**
 * One Finder run. Known Videos (ranked, eligible; at most KNOWN_LIMIT are
 * checked) start their checks at once. The web search starts as soon as it is
 * known to be needed (see `needsSearch`) and fills the rest, up to
 * CHECK_LIMIT checks. With no Known Video it is today's Finder.
 *
 * Checks race, and whatever passes is sent as it finishes; a Known Video that
 * passes before the search is settled waits for it, since the stream opens
 * with what was searched for. Everything is saved before it is sent — the run
 * before it opens, each candidate before its card (so Add works the moment it
 * appears), and the finished run before the stream closes. Kept even when
 * nothing passed. Each Known Video check is reported to `evidence` as it
 * finishes.
 */
export async function* findStream(input: {
  known: readonly KnownVideo[];
  /** The web search: up to `limit` videos, none of `avoid`. */
  search: (limit: number, avoid: string[]) => Promise<{ searchedFor: string[]; videos: FoundVideo[] }>;
  /** Search even when two Known Videos pass and one closes ("Search the web for this gap too"). */
  forceSearch?: boolean;
  model: string;
  check: (video: FoundVideo) => Promise<ResourceCandidate | null>;
  evidence?: (check: KnownCheck) => Promise<void>;
  store: FindStore;
}): AsyncGenerator<string> {
  const { store } = input;
  const known = input.known.slice(0, KNOWN_LIMIT);
  const knownIds = known.map((v) => v.externalId);

  const results: { passed: boolean; verdict: ResourceCandidate["verdict"] | null }[] = [];
  const knownChecks: KnownCheck[] = [];
  let decide!: (search: boolean) => void;
  const decided = new Promise<boolean>((resolve) => (decide = resolve));
  const settle = () => {
    const search = needsSearch(known.length, results, input.forceSearch);
    if (search !== null) decide(search);
  };

  const pending = new Map<string, Promise<{ id: string; c: ResourceCandidate | null }>>();
  for (const v of known) {
    const done = input.check(v).then(async (c) => {
      const candidate: ResourceCandidate | null = c && { ...c, source: "common-ground", match: v.match };
      const k: KnownCheck = { externalId: v.externalId, ...v.match, passed: Boolean(candidate) };
      knownChecks.push(k);
      results.push({ passed: k.passed, verdict: candidate?.verdict ?? null });
      settle();
      await input.evidence?.(k).catch((err) => console.error("[finder] Known Video evidence not recorded", err));
      return { id: v.externalId, c: candidate };
    });
    pending.set(v.externalId, done);
  }
  settle();

  const search = await decided;
  const slots = CHECK_LIMIT - known.length;
  const found = search ? await input.search(slots, knownIds) : { searchedFor: [], videos: [] };
  const web = found.videos.filter((v) => !knownIds.includes(v.externalId)).slice(0, slots);
  for (const v of web) {
    pending.set(
      v.externalId,
      input.check(v).then((c) => ({ id: v.externalId, c: c && { ...c, source: "search" as const } })),
    );
  }

  const findId = await store.open({ searchedFor: found.searchedFor, checked: known.length + web.length, model: input.model, searchSkipped: !search });
  yield finderJson.open(
    found.searchedFor,
    [...known.map((v) => ({ externalId: v.externalId, title: v.title, source: "common-ground" as const })), ...web.map((v) => ({ externalId: v.externalId, title: v.title, source: "search" as const }))],
    !search,
  );
  const passed: ResourceCandidate[] = [];
  while (pending.size) {
    const { id, c } = await Promise.race(pending.values());
    pending.delete(id);
    if (!c) continue;
    await store.add(findId, c);
    yield finderJson.candidate(c, passed.length === 0);
    passed.push(c);
  }
  await store.finish(findId, rankCandidates(passed), knownChecks);
  yield finderJson.close();
}

/** Known Videos that failed the check in any saved run for this target hash: skipped until a re-plan moves the target. */
export function failedKnownVideos(runs: readonly { gapTargetHash: string; knownChecked: readonly KnownCheck[] }[], hash: string): string[] {
  const failed = runs.filter((r) => r.gapTargetHash === hash).flatMap((r) => r.knownChecked.filter((k) => !k.passed).map((k) => k.externalId));
  return [...new Set(failed)];
}

/** What a Known Video lookup embeds, as Same Idea embeds an idea (label and definition). */
export const knownVideoText = {
  gap: (gap: { title: string; closureTarget: string }, nodeLabel: string | null) => ({
    label: gap.title.trim(),
    definition: `${gap.closureTarget.trim()}${nodeLabel ? ` (${nodeLabel.trim()})` : ""}`,
  }),
  repair: (node: { label: string; description: string } | null, belief: string) => ({
    label: node?.label.trim() ?? "this idea",
    definition: `${node ? `${node.description.trim()} ` : ""}Not: "${belief.trim()}"`,
  }),
};
