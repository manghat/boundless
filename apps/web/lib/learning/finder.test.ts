import { describe, expect, it } from "vitest";
import {
  routeCandidate,
  canFind,
  clock,
  finderJson,
  finderResult,
  failedKnownVideos,
  knownVideoText,
  findStream,
  gapTargetHash,
  isStale,
  pickToCheck,
  plainQueries,
  rankCandidates,
  savedCandidates,
  toCandidate,
  visibleCandidates,
  youTubeIdsIn,
  windowUrl,
  type FindStore,
  type FoundVideo,
  type KnownCheck,
  type KnownVideo,
} from "./finder";
import type { CandidateCheck, ResourceCandidate } from "./schemas";

const gap = { closureTarget: "Explain why the chain rule multiplies local gradients", resourceCriteria: "A visual walkthrough of backprop on a tiny network" };

const video: FoundVideo = {
  provider: "youtube",
  externalId: "Ilg3gGewQ5U",
  url: "https://www.youtube.com/watch?v=Ilg3gGewQ5U",
  title: "Backpropagation, step by step",
  author: "3Blue1Brown",
  thumbnailUrl: "https://i.ytimg.com/vi/Ilg3gGewQ5U/hqdefault.jpg",
  durationSeconds: 840,
  publishedAt: "2017-11-03",
};

const check: CandidateCheck = {
  verdict: "closes",
  start: 190,
  end: 560,
  headline: "The stretch from 3:10 is exactly the intuition you're missing.",
  provenance: "It animates the chain rule on a three-neuron network.",
  pace: "settled",
  freshnessNote: null,
  confidence: "confident",
};

function candidate(over: Partial<ResourceCandidate>): ResourceCandidate {
  return { ...toCandidate("cand_x", video, check)!, ...over };
}

describe("canFind", () => {
  it("needs both a closure target and resource criteria", () => {
    expect(canFind(gap)).toBe(true);
    expect(canFind({ ...gap, resourceCriteria: null })).toBe(false);
    expect(canFind({ ...gap, resourceCriteria: "  " })).toBe(false);
    expect(canFind({ resourceCriteria: "x" })).toBe(false);
  });
});

describe("gapTargetHash / isStale", () => {
  it("ignores case and whitespace", () => {
    expect(gapTargetHash(gap)).toBe(gapTargetHash({ closureTarget: `  ${gap.closureTarget.toUpperCase()}`, resourceCriteria: gap.resourceCriteria.replace(/ /g, "  ") }));
  });

  it("changes when the target or criteria change", () => {
    const h = gapTargetHash(gap);
    expect(gapTargetHash({ ...gap, closureTarget: "Derive backprop by hand" })).not.toBe(h);
    expect(gapTargetHash({ ...gap, resourceCriteria: "A written tutorial" })).not.toBe(h);
    // Moving text between the two fields is a different target.
    expect(gapTargetHash({ closureTarget: "ab", resourceCriteria: "c" })).not.toBe(gapTargetHash({ closureTarget: "a", resourceCriteria: "bc" }));
  });

  it("marks results found for an earlier target as stale", () => {
    const h = gapTargetHash(gap);
    expect(isStale(h, gap)).toBe(false);
    expect(isStale(h, { ...gap, closureTarget: "Something else entirely" })).toBe(true);
  });
});

describe("youTubeIdsIn", () => {
  it("finds every distinct video in model text, in order", () => {
    const text = `
https://www.youtube.com/watch?v=Ilg3gGewQ5U — Backprop — visual
https://youtu.be/aircAruvnKk?t=30 — Neural nets
youtube.com/watch?list=PL1&v=tIeHLnjs5U8 — Chain rule
https://www.youtube.com/watch?v=Ilg3gGewQ5U — duplicate
https://example.com/watch?v=notyoutube1 — not youtube
https://www.youtube.com/shorts/abcdefghijk`;
    expect(youTubeIdsIn(text)).toEqual(["Ilg3gGewQ5U", "aircAruvnKk", "tIeHLnjs5U8", "abcdefghijk"]);
  });

  it("returns nothing for prose without links", () => {
    expect(youTubeIdsIn("I couldn't find a good one.")).toEqual([]);
  });
});

describe("plainQueries", () => {
  it("turns grounding queries into words a learner could type", () => {
    expect(
      plainQueries([
        "site youtube com statquest neural networks backpropagation main ideas",
        "site:youtube.com 3blue1brown backpropagation",
        '"https://www.youtube.com/watch?v=Ilg3gGewQ5U"',
        "backpropagation intuition youtube",
        "Backpropagation intuition",
      ]),
    ).toEqual(["statquest neural networks backpropagation main ideas", "3blue1brown backpropagation", "backpropagation intuition"]);
  });
});

describe("pickToCheck", () => {
  it("skips attached or dismissed videos and respects the limit", () => {
    expect(pickToCheck(["a", "b", "c", "d", "e"], ["b"], 3)).toEqual(["a", "c", "d"]);
  });
});

describe("toCandidate", () => {
  it("drops videos that don't close the gap", () => {
    expect(toCandidate("c", video, { ...check, verdict: "no" })).toBeNull();
  });

  it("drops windows that are unreadable, inverted or too short", () => {
    expect(toCandidate("c", video, { ...check, start: Number.NaN })).toBeNull();
    expect(toCandidate("c", video, { ...check, start: 500, end: 300 })).toBeNull();
    expect(toCandidate("c", video, { ...check, start: 100, end: 105 })).toBeNull();
  });

  it("clamps the window to the video and carries freshness", () => {
    const c = toCandidate("cand_1", video, { ...check, start: -4, end: 9999, freshnessNote: "  " })!;
    expect(c.window).toEqual({ start: 0, end: 840 });
    expect(c.freshness).toEqual({ publishedAt: "2017-11-03", pace: "settled", note: null });
    expect(c.resource).not.toHaveProperty("publishedAt");
    expect(c.id).toBe("cand_1");
  });

  it("produces something the stream schema accepts", () => {
    const c = toCandidate("cand_1", video, check)!;
    const text = finderJson.open(["backprop visual"], [{ externalId: video.externalId, title: video.title }]) + finderJson.candidate(c, true) + finderJson.candidate(c, false) + finderJson.close();
    expect(finderResult.parse(JSON.parse(text)).candidates).toHaveLength(2);
  });
});

describe("ranking", () => {
  const partly = candidate({ id: "p", verdict: "partly", confidence: "confident" });
  const closesUnsure = candidate({ id: "cu", verdict: "closes", confidence: "tentative" });
  const closesSure = candidate({ id: "cs", verdict: "closes", confidence: "confident", window: { start: 0, end: 600 } });
  const closesSureShort = candidate({ id: "css", verdict: "closes", confidence: "confident", window: { start: 0, end: 200 } });

  it("puts closes before partly, surer first, tighter windows first", () => {
    expect(rankCandidates([partly, closesUnsure, closesSure, closesSureShort]).map((c) => c.id)).toEqual(["css", "cs", "cu", "p"]);
  });

  it("shows at most two offered candidates", () => {
    const shown = visibleCandidates([
      { ...partly, status: "offered" as const },
      { ...closesSureShort, status: "dismissed" as const },
      { ...closesSure, status: "offered" as const },
      { ...closesUnsure, status: "offered" as const },
    ]);
    expect(shown.map((c) => c.id)).toEqual(["cs", "cu"]);
  });

  it("ranks a saved run's candidates, whatever order their checks finished in", () => {
    const rows = [
      { candidate: candidate({ id: "late-partly", verdict: "partly" }), status: "offered" as const },
      { candidate: candidate({ id: "tentative", confidence: "tentative" }), status: "dismissed" as const },
      { candidate: candidate({ id: "best" }), status: "offered" as const },
    ];
    expect(savedCandidates(rows).map((c) => [c.id, c.status])).toEqual([
      ["best", "offered"],
      ["tentative", "dismissed"],
      ["late-partly", "offered"],
    ]);
  });

  it("treats streamed candidates without a status as offered", () => {
    expect(visibleCandidates([partly]).map((c) => c.id)).toEqual(["p"]);
  });
});

describe("clock / windowUrl", () => {
  it("writes times the way a player does", () => {
    expect(clock(0)).toBe("0:00");
    expect(clock(190)).toBe("3:10");
    expect(clock(3725)).toBe("1:02:05");
  });

  it("opens the video at the window start", () => {
    expect(windowUrl(candidate({}))).toBe("https://www.youtube.com/watch?v=Ilg3gGewQ5U&t=190s");
  });
});

describe("findStream", () => {
  function deferred<T>() {
    let resolve!: (v: T) => void;
    const promise = new Promise<T>((r) => (resolve = r));
    return { promise, resolve };
  }

  /** A store that records every save, in order with the chunks sent. */
  function recordingStore(log: string[], hold?: Promise<void>): FindStore {
    return {
      open: async ({ checked }) => (log.push(`open:${checked}`), "find_1"),
      add: async (findId, c) => {
        await hold;
        log.push(`add:${findId}:${c.resource.externalId}`);
      },
      finish: async (findId, cs) => void log.push(`finish:${findId}:${cs.map((c) => c.resource.externalId).join(",")}`),
    };
  }

  const videoA = { ...video, externalId: "aaaaaaaaaaa", title: "A" };
  const videoB = { ...video, externalId: "bbbbbbbbbbb", title: "B" };
  const passes = (v: FoundVideo, over: Partial<ResourceCandidate> = {}) => candidate({ id: `cand_${v.title}`, resource: { ...candidate({}).resource, externalId: v.externalId }, ...over });

  it("saves a candidate before sending its card, while other checks are still running", async () => {
    const log: string[] = [];
    const slow = deferred<ResourceCandidate | null>();
    const saved = deferred<void>();
    const stream = findStream({
      known: [],
      search: async () => ({ searchedFor: ["chain rule"], videos: [videoA, videoB] }),
      model: "m",
      check: (v) => (v === videoA ? slow.promise : Promise.resolve(passes(v, { verdict: "partly" }))),
      store: recordingStore(log, saved.promise),
    });

    expect((await stream.next()).value).toContain('"checking"');
    expect(log).toEqual(["open:2"]);

    // B passed, but its card waits until it is saved.
    const card = stream.next();
    let sent = false;
    void card.then(() => (sent = true));
    await new Promise((r) => setTimeout(r, 0));
    expect(sent).toBe(false);
    saved.resolve();
    expect((await card).value).toContain(videoB.externalId);
    expect(log).toEqual(["open:2", "add:find_1:bbbbbbbbbbb"]);

    // A is still being watched; nothing is finished yet.
    slow.resolve(passes(videoA, { verdict: "closes" }));
    expect((await stream.next()).value).toContain(videoA.externalId);
    expect((await stream.next()).value).toBe(finderJson.close());
    expect(log.at(-1)).toBe("finish:find_1:aaaaaaaaaaa,bbbbbbbbbbb");
    expect((await stream.next()).done).toBe(true);
  });

  it("sends a valid result and still finishes the run when nothing passes", async () => {
    const log: string[] = [];
    let text = "";
    for await (const chunk of findStream({ known: [], search: async () => ({ searchedFor: [], videos: [videoA] }), model: "m", check: async () => null, store: recordingStore(log) })) {
      text += chunk;
    }
    expect(finderResult.parse(JSON.parse(text)).candidates).toEqual([]);
    expect(log).toEqual(["open:1", "finish:find_1:"]);
  });
});

describe("a go-deeper video as a candidate", () => {
  const video = { provider: "youtube" as const, externalId: "abcdefghijk", url: "https://www.youtube.com/watch?v=abcdefghijk", title: "t", author: null, thumbnailUrl: "x", durationSeconds: 600, publishedAt: null };
  const focus = { title: "Moves", closureTarget: "What a move does", nodeId: "moves" };
  const check = { verdict: "closes" as const, start: 30, end: 120, headline: "Shows it.", provenance: "p", pace: "settled" as const, freshnessNote: null, confidence: "confident" as const };

  it("keeps the check's window, with the stop as its focus", () => {
    expect(routeCandidate("cand_1", video, check, focus)).toMatchObject({ id: "cand_1", verdict: "closes", window: { start: 30, end: 120 }, routeFocus: focus });
  });

  it("is kept when the check turns it down, so it can still be added, on the whole video", () => {
    expect(routeCandidate("cand_1", video, { ...check, verdict: "no", headline: "It misses this." }, focus)).toMatchObject({ verdict: "no", headline: "It misses this.", window: { start: 0, end: 600 }, routeFocus: focus });
  });

  it("says so when it couldn't be checked", () => {
    expect(routeCandidate("cand_1", { ...video, durationSeconds: null }, null, focus)).toMatchObject({ verdict: "no", confidence: "tentative", headline: "I couldn't check this video." });
  });
});

describe("the Finder run: Known Videos first", () => {
  const vid = (id: string): FoundVideo => ({ ...video, externalId: id.padEnd(11, id[0]), title: id });
  const known = (id: string, concept = `${id}-vid/idea`): KnownVideo => ({ ...vid(id), match: { concept, commonIdea: "c/idea" } });
  const pass = (v: FoundVideo, verdict: "closes" | "partly" = "partly") =>
    candidate({ id: `cand_${v.title}`, verdict, resource: { ...candidate({}).resource, externalId: v.externalId } });

  /** A store that keeps what the run saved. */
  function memoryStore() {
    const saved = { run: null as null | Parameters<FindStore["open"]>[0], added: [] as ResourceCandidate[], known: [] as KnownCheck[] };
    const store: FindStore = {
      open: async (run) => ((saved.run = run), "find_1"),
      add: async (_id, c) => void saved.added.push(c),
      finish: async (_id, _cs, k) => void (saved.known = k),
    };
    return { saved, store };
  }

  /** Runs the Finder to the end and returns what it streamed, parsed, plus every search asked for. */
  async function run(opts: {
    known?: KnownVideo[];
    web?: FoundVideo[];
    verdicts?: Record<string, "closes" | "partly" | "no">;
    forceSearch?: boolean;
  }) {
    const { saved, store } = memoryStore();
    const searches: { limit: number; avoid: string[] }[] = [];
    const checked: string[] = [];
    const evidence: KnownCheck[] = [];
    let text = "";
    for await (const chunk of findStream({
      known: opts.known ?? [],
      search: async (limit, avoid) => (searches.push({ limit, avoid }), { searchedFor: ["chain rule"], videos: (opts.web ?? []).slice(0, limit) }),
      forceSearch: opts.forceSearch,
      model: "m",
      check: async (v) => {
        checked.push(v.title);
        const verdict = opts.verdicts?.[v.title] ?? "partly";
        return verdict === "no" ? null : pass(v, verdict);
      },
      evidence: async (k) => void evidence.push(k),
      store,
    })) {
      text += chunk;
    }
    return { result: finderResult.parse(JSON.parse(text)), saved, searches, checked, evidence };
  }

  const web = ["w1", "w2", "w3", "w4", "w5"].map(vid);

  it("with no Known Video, searches and checks up to 4 web videos, as today", async () => {
    const r = await run({ web });
    expect(r.searches).toEqual([{ limit: 4, avoid: [] }]);
    expect(r.checked.sort()).toEqual(["w1", "w2", "w3", "w4"]);
    expect(r.result.searchedFor).toEqual(["chain rule"]);
    expect(r.result.searchSkipped).toBe(false);
    expect(r.result.candidates.map((c) => c.source)).toEqual(["search", "search", "search", "search"]);
    expect(r.saved.run).toMatchObject({ searchedFor: ["chain rule"], checked: 4, searchSkipped: false });
    expect(r.saved.known).toEqual([]);
  });

  const [k1, k2, k3] = [known("k1"), known("k2"), known("k3")];

  it("skips the search when two Known Videos pass and one closes", async () => {
    const r = await run({ known: [k1, k2], web, verdicts: { k1: "closes", k2: "partly" } });
    expect(r.searches).toEqual([]);
    expect(r.checked.sort()).toEqual(["k1", "k2"]);
    expect(r.result.searchedFor).toEqual([]);
    expect(r.result.searchSkipped).toBe(true);
    expect(r.result.candidates.map((c) => [c.source, c.match])).toEqual([
      ["common-ground", { concept: "k1-vid/idea", commonIdea: "c/idea" }],
      ["common-ground", { concept: "k2-vid/idea", commonIdea: "c/idea" }],
    ]);
    expect(r.saved.run).toMatchObject({ searchedFor: [], checked: 2, searchSkipped: true });
    // What is saved is what a cached run reads back.
    expect(r.saved.added.map((c) => [c.source, c.match?.concept]).sort()).toEqual([
      ["common-ground", "k1-vid/idea"],
      ["common-ground", "k2-vid/idea"],
    ]);
  });

  it("searches to fill the other two checks when both pass but neither closes", async () => {
    const r = await run({ known: [k1, k2], web, verdicts: { k1: "partly", k2: "partly" } });
    expect(r.searches).toEqual([{ limit: 2, avoid: [k1.externalId, k2.externalId] }]);
    expect(r.checked.sort()).toEqual(["k1", "k2", "w1", "w2"]);
    expect(r.result.searchSkipped).toBe(false);
    expect(r.result.candidates.map((c) => c.source).sort()).toEqual(["common-ground", "common-ground", "search", "search"]);
  });

  it("searches when a Known Video fails, even if the other closes", async () => {
    const r = await run({ known: [k1, k2], web, verdicts: { k1: "closes", k2: "no" } });
    expect(r.searches).toHaveLength(1);
    expect(r.checked).toHaveLength(4);
  });

  it("checks at most two Known Videos", async () => {
    const r = await run({ known: [k1, k2, k3], web, verdicts: { k1: "closes" } });
    expect(r.checked.sort()).toEqual(["k1", "k2"]);
  });

  it("with one Known Video, the search fills the other three checks", async () => {
    const r = await run({ known: [k1], web, verdicts: { k1: "closes" } });
    expect(r.searches).toEqual([{ limit: 3, avoid: [k1.externalId] }]);
    expect(r.checked.sort()).toEqual(["k1", "w1", "w2", "w3"]);
  });

  it("never checks a web hit that is already being checked as a Known Video", async () => {
    const r = await run({ known: [k1], web: [vid("k1"), ...web], verdicts: {} });
    expect(r.checked.sort()).toEqual(["k1", "w1", "w2"]);
  });

  it("forceSearch searches even when the skip rule would skip it", async () => {
    const r = await run({ known: [k1, k2], web, verdicts: { k1: "closes", k2: "closes" }, forceSearch: true });
    expect(r.searches).toEqual([{ limit: 2, avoid: [k1.externalId, k2.externalId] }]);
    expect(r.result.searchSkipped).toBe(false);
    expect(r.checked).toHaveLength(4);
  });

  it("remembers every Known Video it checked and whether it passed, and reports each as evidence", async () => {
    const r = await run({ known: [k1, k2], web, verdicts: { k1: "partly", k2: "no" } });
    const expected = [
      { externalId: k1.externalId, concept: "k1-vid/idea", commonIdea: "c/idea", passed: true },
      { externalId: k2.externalId, concept: "k2-vid/idea", commonIdea: "c/idea", passed: false },
    ];
    const byId = (a: KnownCheck, b: KnownCheck) => a.externalId.localeCompare(b.externalId);
    expect(r.saved.known.sort(byId)).toEqual(expected);
    expect(r.evidence.sort(byId)).toEqual(expected);
  });

  it("starts the search as soon as a Known Video fails, without waiting for the other check", async () => {
    let releaseSlow!: () => void;
    const slow = new Promise<void>((r) => (releaseSlow = r));
    const searched: string[] = [];
    const { store } = memoryStore();
    const stream = findStream({
      known: [k1, k2],
      search: async () => (searched.push("now"), releaseSlow(), { searchedFor: ["q"], videos: [] }),
      model: "m",
      check: async (v) => (v === k1 ? (await slow, pass(v, "closes")) : null),
      store,
    });
    let text = "";
    for await (const chunk of stream) text += chunk;
    expect(searched).toEqual(["now"]);
    expect(finderResult.parse(JSON.parse(text)).candidates).toHaveLength(1);
  });
});

describe("Known Videos that failed", () => {
  const k = (externalId: string, passed: boolean) => ({ externalId, concept: `${externalId}/a`, commonIdea: null, passed });
  const runs = [
    { gapTargetHash: "h1", knownChecked: [k("aaaaaaaaaaa", false), k("bbbbbbbbbbb", true)] },
    { gapTargetHash: "h0", knownChecked: [k("ccccccccccc", false)] },
  ];

  it("are skipped on later runs for the same target hash", () => {
    expect(failedKnownVideos(runs, "h1")).toEqual(["aaaaaaaaaaa"]);
  });

  it("are tried again once the target moves", () => {
    expect(failedKnownVideos(runs, "h2")).toEqual([]);
  });
});

describe("the text a Known Video lookup embeds", () => {
  it("is a gap's title, closure target and the label of the node it blocks", () => {
    expect(knownVideoText.gap({ title: "Chain rule intuition", closureTarget: "Explain why local gradients multiply." }, "Backpropagation")).toEqual({
      label: "Chain rule intuition",
      definition: "Explain why local gradients multiply. (Backpropagation)",
    });
  });

  it("is a repair's node label and description, plus the misconception being revised", () => {
    expect(knownVideoText.repair({ label: "Backpropagation", description: "How errors flow back." }, "Gradients add up.")).toEqual({
      label: "Backpropagation",
      definition: 'How errors flow back. Not: "Gradients add up."',
    });
  });
});
