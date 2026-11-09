/**
 * The launch seed's run (spec #317, settled in #299): understand every video
 * in the seed corpus as the owner, a few at a time, inside the spending caps.
 * Pure orchestration: importing, understanding, saving and reading usage are
 * injected, so the caps are tested with fakes and `scripts/seed.ts` wires the
 * real ones.
 */
import { DEFAULT_PRICED_MODEL, estimatedCostUsd, type CallUsage } from "./cost";
import type { ResourceUnderstanding } from "./schemas";

/** The caps (#299, with the owner's $52 early-check line for the career track, about $44–47 expected). */
export const SEED_CAPS = {
  /** A video estimated above this is skipped and listed. */
  perVideo: 0.3,
  /** Videos understood before the early check. */
  earlyCheckAfter: 30,
  /** The early check stops the run when spend projects above this for the corpus. */
  projectedCorpus: 52,
  /** No new video starts once seed spend reaches this; in-flight ones finish. */
  hardStop: 57,
  /** The total, the final rebuild included, stays under this. */
  total: 60,
} as const;

/**
 * Video input tokens per second at MEDIA_RESOLUTION_LOW: about 66 per frame at
 * one frame a second plus 32 of audio, rounded up.
 */
const VIDEO_TOKENS_PER_SECOND = 100;
/** The understand prompt itself. */
const PROMPT_TOKENS = 1_000;
/** A whole understanding with low thinking, erring high. */
const OUTPUT_TOKENS = 12_000;

/** Dollars an understand call on a video this long is expected to cost, at the prices in force on `at`. */
export function estimateUnderstandCost(durationSeconds: number, at: Date, model: string = DEFAULT_PRICED_MODEL): number {
  return estimatedCostUsd({
    model,
    createdAt: at,
    inputTokens: Math.ceil(durationSeconds) * VIDEO_TOKENS_PER_SECOND + PROMPT_TOKENS,
    cachedInputTokens: 0,
    outputTokens: OUTPUT_TOKENS,
    searchQueries: 0,
  });
}

const dollars = (n: number) => `$${n.toFixed(2)}`;

/** A corpus entry. Its length (from the corpus) is what the per-video cap estimates from, before anything is imported. */
export type SeedVideo = { youtubeId: string; title: string; durationSeconds: number | null };

/**
 * The videos of the seed corpus (`fixtures/seed-corpus.json`): every entry,
 * whatever its field (machine learning, biology, career), once each.
 */
export function seedVideos(corpus: { videos: { youtubeId: string; title: string; durationSeconds?: number | null; field?: string }[] }): SeedVideo[] {
  const seen = new Set<string>();
  const out: SeedVideo[] = [];
  for (const v of corpus.videos) {
    if (seen.has(v.youtubeId)) continue;
    seen.add(v.youtubeId);
    out.push({ youtubeId: v.youtubeId, title: v.title, durationSeconds: v.durationSeconds ?? null });
  }
  return out;
}

/** One `ai_usage` row counted against the seed. */
export type SeedUsageRow = CallUsage & { kind: string; model: string | null; createdAt: Date };

/** A ready understanding held in another database, for `--copy-from`. */
export type SeedCopy = { understanding: ResourceUnderstanding; model: string };

export type SeedDeps = {
  /** Imports the video as the owner. Ready when the owner already holds (or import copied) a ready understanding. */
  prepare: (v: SeedVideo) => Promise<{ ready: true } | { ready: false; resourceId: string }>;
  /** Understands the video and saves it, as the understand route does. Throws when it fails. */
  understand: (v: SeedVideo, resourceId: string) => Promise<void>;
  /** The `ai_usage` rows counted against the seed: everything since it started. */
  usage: () => Promise<SeedUsageRow[]>;
  now: () => Date;
  /** `--copy-from`: the video's ready understanding in the other database, or null. With it, nothing is understood. */
  source?: (v: SeedVideo) => Promise<SeedCopy | null>;
  /** `--copy-from`: saves a copied understanding through the same path an understanding takes. */
  save?: (v: SeedVideo, resourceId: string, copy: SeedCopy) => Promise<void>;
  log?: (line: string) => void;
};

export type SeedReport = {
  understood: string[];
  copied: string[];
  alreadyReady: string[];
  skipped: { youtubeId: string; reason: string }[];
  failed: { youtubeId: string; error: string }[];
  /** Videos never started because the run stopped. */
  notStarted: number;
  /** Why the run stopped starting videos, if it did. */
  stop: null | { reason: "early-check"; spend: number; projected: number } | { reason: "hard-stop"; spend: number };
  /** Seed spend (everything since the seed started), priced on each call's date. */
  spend: number;
};

/** Seed spend from usage rows, each priced on its own date, and how many understand calls it holds. */
export function seedSpend(rows: SeedUsageRow[]): { spend: number; understandSpend: number; understandCalls: number } {
  let spend = 0;
  let understandSpend = 0;
  let understandCalls = 0;
  for (const row of rows) {
    const cost = estimatedCostUsd(row);
    spend += cost;
    if (row.kind === "understand") {
      understandSpend += cost;
      understandCalls++;
    }
  }
  return { spend, understandSpend, understandCalls };
}

export async function runSeed(videos: SeedVideo[], deps: SeedDeps, opts: { concurrency?: number } = {}): Promise<SeedReport> {
  const report: SeedReport = { understood: [], copied: [], alreadyReady: [], skipped: [], failed: [], notStarted: 0, stop: null, spend: 0 };
  const queue = [...videos];
  /** Estimates of understand calls under way, not yet in `ai_usage`. */
  const inFlight = new Map<string, number>();
  let checked = false;

  /**
   * Before each video: the early check (once, at 30 understood) and the hard
   * stop. When it may start, its estimate is reserved in the same tick as the
   * check, so workers checking together can't all slip under $57.
   */
  const mayStart = async (v: SeedVideo, estimate: number): Promise<boolean> => {
    if (report.stop) return false;
    const { spend, understandSpend, understandCalls } = seedSpend(await deps.usage());
    if (report.stop) return false;
    if (!checked && understandCalls >= SEED_CAPS.earlyCheckAfter) {
      checked = true;
      const projected = spend + (understandSpend / understandCalls) * (queue.length + inFlight.size + 1);
      if (projected > SEED_CAPS.projectedCorpus) {
        report.stop = { reason: "early-check", spend, projected };
        deps.log?.(`Early check: ${dollars(spend)} after ${understandCalls} videos projects to ${dollars(projected)}, over ${dollars(SEED_CAPS.projectedCorpus)}. Stopping.`);
        return false;
      }
    }
    const committed = spend + [...inFlight.values()].reduce((a, b) => a + b, 0);
    if (committed >= SEED_CAPS.hardStop) {
      report.stop = { reason: "hard-stop", spend };
      deps.log?.(`Hard stop: ${dollars(committed)} spent or under way, at the ${dollars(SEED_CAPS.hardStop)} line. Starting nothing new.`);
      return false;
    }
    inFlight.set(v.youtubeId, estimate);
    return true;
  };

  /** Understands one video whose estimate is reserved; releases it whatever happens. */
  const one = async (v: SeedVideo) => {
    try {
      const prepared = await deps.prepare(v);
      if (prepared.ready) {
        report.alreadyReady.push(v.youtubeId);
        return;
      }
      await deps.understand(v, prepared.resourceId);
      report.understood.push(v.youtubeId);
    } catch (err) {
      report.failed.push({ youtubeId: v.youtubeId, error: err instanceof Error ? err.message : String(err) });
    } finally {
      inFlight.delete(v.youtubeId);
    }
  };

  /** `--copy-from`: no model calls, so no caps. */
  const copyOne = async (v: SeedVideo, source: NonNullable<SeedDeps["source"]>, save: NonNullable<SeedDeps["save"]>) => {
    try {
      const prepared = await deps.prepare(v);
      if (prepared.ready) {
        report.alreadyReady.push(v.youtubeId);
        return;
      }
      const copy = await source(v);
      if (!copy) {
        report.skipped.push({ youtubeId: v.youtubeId, reason: "not understood in the source database" });
        return;
      }
      await save(v, prepared.resourceId, copy);
      report.copied.push(v.youtubeId);
    } catch (err) {
      report.failed.push({ youtubeId: v.youtubeId, error: err instanceof Error ? err.message : String(err) });
    }
  };

  const worker = async () => {
    for (let v = queue.shift(); v; v = queue.shift()) {
      if (deps.source && deps.save) {
        await copyOne(v, deps.source, deps.save);
        continue;
      }
      if (v.durationSeconds == null) {
        report.skipped.push({ youtubeId: v.youtubeId, reason: "length unknown" });
        continue;
      }
      const estimate = estimateUnderstandCost(v.durationSeconds, deps.now());
      if (estimate > SEED_CAPS.perVideo) {
        report.skipped.push({ youtubeId: v.youtubeId, reason: `estimated ${dollars(estimate)}, over ${dollars(SEED_CAPS.perVideo)}` });
        continue;
      }
      if (!(await mayStart(v, estimate))) {
        queue.unshift(v);
        return;
      }
      await one(v);
    }
  };
  await Promise.all(Array.from({ length: opts.concurrency ?? 4 }, worker));
  report.notStarted = queue.length;
  report.spend = seedSpend(await deps.usage()).spend;
  return report;
}
