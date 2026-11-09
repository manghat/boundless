import { describe, expect, it } from "vitest";
import seedCorpus from "./fixtures/seed-corpus.json";
import { estimateUnderstandCost, runSeed, seedVideos, type SeedDeps, type SeedUsageRow, type SeedVideo } from "./seed";

const NOV = new Date("2026-11-10T10:00:00Z");

const video = (n: number, durationSeconds: number | null = 600): SeedVideo => ({
  youtubeId: `v${n}`,
  title: `Video ${n}`,
  durationSeconds,
});
const corpus = (count: number, durationSeconds = 600) => Array.from({ length: count }, (_, i) => video(i + 1, durationSeconds));

/** A fake world: an owner library, an ai_usage ledger, and an understand call that costs about `dollarsPerVideo`. */
function fakeWorld(
  opts: {
    ready?: string[];
    dollarsPerVideo?: number | ((youtubeId: string) => number);
    spentBefore?: number;
    now?: Date;
    fail?: string[];
    source?: Record<string, string>;
  } = {},
) {
  const ready = new Set(opts.ready ?? []);
  const understood: string[] = [];
  const saved: { youtubeId: string; model: string }[] = [];
  const spendAtStart: number[] = [];
  let inFlight = 0;
  let maxInFlight = 0;
  const now = opts.now ?? NOV;
  // At 2026 prices, $1 is 1,333,333 uncached input tokens of gemini-3.8-flash (the 2026 dollar is the unit here).
  const tokensFor = (dollars: number) => Math.round((dollars / 0.75) * 1_000_000);
  const row = (dollars: number, kind = "understand"): SeedUsageRow => ({
    kind,
    model: "gemini-3.8-flash",
    createdAt: now,
    inputTokens: tokensFor(dollars),
    cachedInputTokens: 0,
    outputTokens: 0,
    searchQueries: 0,
  });
  const ledger: SeedUsageRow[] = opts.spentBefore ? [row(opts.spentBefore, "plan")] : [];
  const recorded = () => ledger.reduce((sum, r) => sum + (r.inputTokens / 1_000_000) * (now >= new Date("2027-01-01") ? 1.5 : 0.75), 0);
  const deps: SeedDeps = {
    prepare: async (v) => (ready.has(v.youtubeId) ? { ready: true } : { ready: false, resourceId: `res-${v.youtubeId}` }),
    understand: async (v) => {
      spendAtStart.push(recorded());
      inFlight++;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise((r) => setTimeout(r, 1));
      inFlight--;
      if (opts.fail?.includes(v.youtubeId)) throw new Error("model said no");
      const d = opts.dollarsPerVideo ?? 0.1;
      ledger.push(row(typeof d === "function" ? d(v.youtubeId) : d));
      understood.push(v.youtubeId);
      ready.add(v.youtubeId);
    },
    usage: async () => ledger,
    now: () => now,
    ...(opts.source && {
      source: async (v: SeedVideo) => (opts.source![v.youtubeId] ? { understanding: {} as never, model: opts.source![v.youtubeId]! } : null),
      save: async (v: SeedVideo, _resourceId: string, copy: { model: string }) => {
        saved.push({ youtubeId: v.youtubeId, model: copy.model });
        ready.add(v.youtubeId);
      },
    }),
  };
  return {
    deps,
    understood,
    saved,
    maxInFlight: () => maxInFlight,
    started: () => spendAtStart.length,
    spendAtStart: () => spendAtStart,
  };
}

describe("runSeed", () => {
  it("understands every video the owner doesn't hold ready, and skips the ready ones", async () => {
    const world = fakeWorld({ ready: ["v2"] });
    const report = await runSeed(corpus(3), world.deps);
    expect(world.understood.sort()).toEqual(["v1", "v3"]);
    expect(report.understood.sort()).toEqual(["v1", "v3"]);
    expect(report.alreadyReady).toEqual(["v2"]);
    expect(report.stop).toBeNull();
  });
});

describe("seedVideos", () => {
  it("reads every video in the corpus whatever its field, once each", () => {
    const videos = seedVideos({
      videos: [
        { youtubeId: "a", title: "A", durationSeconds: 600, field: "machine-learning" },
        { youtubeId: "b", title: "B", durationSeconds: 700, field: "biology" },
        { youtubeId: "c", title: "C", durationSeconds: 800, field: "career" },
        { youtubeId: "a", title: "A again", durationSeconds: 600, field: "career" },
      ],
    });
    expect(videos).toEqual([
      { youtubeId: "a", title: "A", durationSeconds: 600 },
      { youtubeId: "b", title: "B", durationSeconds: 700 },
      { youtubeId: "c", title: "C", durationSeconds: 800 },
    ]);
  });

  it("reads the committed launch corpus: 402 videos across machine learning, biology and career", () => {
    expect(seedVideos(seedCorpus)).toHaveLength(402);
    expect(new Set(seedCorpus.videos.map((v) => v.field))).toEqual(new Set(["machine-learning", "biology", "career"]));
  });
});

describe("runSeed --copy-from", () => {
  it("saves each video's ready understanding (with its model) from the other database, and understands nothing", async () => {
    const world = fakeWorld({ ready: ["v3"], source: { v1: "gemini-3.8-flash", v2: "gemini-3.7-flash" } });
    const report = await runSeed([video(1), video(2), video(3), video(4)], world.deps);
    expect(world.understood).toEqual([]);
    expect(world.saved.sort((a, b) => a.youtubeId.localeCompare(b.youtubeId))).toEqual([
      { youtubeId: "v1", model: "gemini-3.8-flash" },
      { youtubeId: "v2", model: "gemini-3.7-flash" },
    ]);
    expect(report.copied.sort()).toEqual(["v1", "v2"]);
    expect(report.alreadyReady).toEqual(["v3"]);
    expect(report.skipped).toEqual([{ youtubeId: "v4", reason: "not understood in the source database" }]);
  });

  it("copies a video too long to understand within the per-video cap, since copying costs nothing", async () => {
    const world = fakeWorld({ source: { v1: "gemini-3.8-flash" } });
    const report = await runSeed([video(1, 3 * 60 * 60)], world.deps);
    expect(report.copied).toEqual(["v1"]);
  });
});

describe("estimateUnderstandCost", () => {
  it("prices a typical 14-minute video near production's $0.108 average", () => {
    expect(estimateUnderstandCost(14 * 60, NOV)).toBeGreaterThan(0.08);
    expect(estimateUnderstandCost(14 * 60, NOV)).toBeLessThan(0.14);
  });

  it("keeps the corpus's longest video (45 minutes) under $0.30 at 2026 prices, and over it at 2027's doubled prices", () => {
    expect(estimateUnderstandCost(45 * 60, NOV)).toBeLessThan(0.3);
    expect(estimateUnderstandCost(45 * 60, new Date("2027-01-01T00:00:00Z"))).toBeGreaterThan(0.3);
  });
});

describe("runSeed caps", () => {
  it("skips and lists a video estimated above $0.30 from its length, without understanding it", async () => {
    const world = fakeWorld();
    const report = await runSeed([video(1, 600), video(2, 3 * 60 * 60)], world.deps);
    expect(world.understood).toEqual(["v1"]);
    expect(report.skipped).toEqual([{ youtubeId: "v2", reason: expect.stringMatching(/estimated \$0\.\d\d, over \$0\.30/) }]);
  });

  it("stops after 30 videos when spend so far projects above $52 for the corpus", async () => {
    const world = fakeWorld({ dollarsPerVideo: 1 });
    const report = await runSeed(corpus(100), world.deps);
    expect(report.stop).toEqual({ reason: "early-check", spend: expect.any(Number), projected: expect.any(Number) });
    expect(report.stop?.reason === "early-check" && report.stop.projected).toBeGreaterThan(52);
    // The check runs at 30; the up-to-three still in flight finish.
    expect(world.understood.length).toBeGreaterThanOrEqual(30);
    expect(world.understood.length).toBeLessThanOrEqual(33);
    expect(report.notStarted).toBe(100 - world.understood.length);
  });

  it("carries on past the early check when the projection is within $52", async () => {
    const world = fakeWorld({ dollarsPerVideo: 0.1 });
    const report = await runSeed(corpus(100), world.deps);
    expect(report.stop).toBeNull();
    expect(world.understood).toHaveLength(100);
  });

  it("prices each call on its own date: the same tokens cost double after 2026-12-31 and trip the early check", async () => {
    // $0.12 of 2026 tokens a video projects to $48 for 400 videos; at 2027 prices it projects to $96.
    const in2026 = await runSeed(corpus(400), fakeWorld({ dollarsPerVideo: 0.12 }).deps);
    expect(in2026.stop).toBeNull();
    const in2027 = await runSeed(corpus(400), fakeWorld({ dollarsPerVideo: 0.12, now: new Date("2027-01-02T10:00:00Z") }).deps);
    expect(in2027.stop?.reason).toBe("early-check");
  });

  it("starts nothing new once seed spend reaches $57, and lets the videos in flight finish", async () => {
    // 40-minute videos (estimated about $0.23): a cheap first 30 so the early check passes, then $0.25 each until the hard stop.
    const world = fakeWorld({ dollarsPerVideo: (id) => (Number(id.slice(1)) <= 30 ? 0.1 : 0.25) });
    const report = await runSeed(corpus(300, 40 * 60), world.deps);
    expect(report.stop?.reason).toBe("hard-stop");
    // No video started at or past $57 recorded.
    expect(world.spendAtStart().every((s) => s < 57)).toBe(true);
    // Everything started was finished and is counted.
    expect(world.started()).toEqual(world.understood.length);
    expect(report.understood).toHaveLength(world.understood.length);
    expect(report.notStarted).toBe(300 - world.understood.length);
    expect(report.spend).toBeGreaterThanOrEqual(56.5);
    expect(report.spend).toBeLessThan(60);
  });

  it("counts in-flight estimates toward $57, so the stop doesn't overshoot by a whole batch", async () => {
    // $56.95 already spent: the first of 4 workers starts a ~$0.09 video, and the other three see it under way.
    const world = fakeWorld({ spentBefore: 56.95 });
    const report = await runSeed(corpus(10), world.deps);
    expect(world.started()).toBe(1);
    expect(report.stop?.reason).toBe("hard-stop");
    expect(report.notStarted).toBe(9);
  });

  it("understands 4 at a time", async () => {
    const world = fakeWorld();
    await runSeed(corpus(12), world.deps);
    expect(world.maxInFlight()).toBe(4);
  });

  it("lists a failed video and carries on with the rest", async () => {
    const world = fakeWorld({ fail: ["v2"] });
    const report = await runSeed(corpus(3), world.deps);
    expect(report.failed).toEqual([{ youtubeId: "v2", error: "model said no" }]);
    expect(report.understood.sort()).toEqual(["v1", "v3"]);
  });

  it("resumes after an interruption: a rerun skips what's ready and carries on", async () => {
    const world = fakeWorld();
    // Killed after the first 20: as if only they had run.
    await runSeed(corpus(60).slice(0, 20), world.deps);
    const second = await runSeed(corpus(60), world.deps);
    expect(second.alreadyReady).toHaveLength(20);
    expect(second.understood).toHaveLength(40);
    expect(new Set(world.understood).size).toBe(60);
  });

  it("counts spend across runs: a rerun's caps read the whole seed's usage", async () => {
    const world = fakeWorld({ dollarsPerVideo: 1 });
    // 25 understood before the interruption; the early check still comes at 30 overall.
    await runSeed(corpus(100).slice(0, 25), world.deps);
    const second = await runSeed(corpus(100), world.deps);
    expect(second.stop?.reason).toBe("early-check");
    expect(world.understood.length).toBeLessThanOrEqual(33);
  });

  it("skips a video whose length is unknown, since its cost can't be estimated", async () => {
    const world = fakeWorld();
    const report = await runSeed([video(1, null)], world.deps);
    expect(world.understood).toEqual([]);
    expect(report.skipped).toEqual([{ youtubeId: "v1", reason: "length unknown" }]);
  });
});
