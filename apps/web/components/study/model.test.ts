import { describe, expect, it } from "vitest";
import { samplePlan, sampleUnderstanding } from "@/lib/learning/fixtures";
import {
  buildStudySegments,
  challengeReadiness,
  coveragePhrase,
  listWords,
  resolveStart,
  segmentAt,
  skipRun,
  spanWords,
  watchedWords,
  worthYourTime,
} from "./model";

const segments = buildStudySegments(sampleUnderstanding.segments, samplePlan);

describe("buildStudySegments", () => {
  it("joins each resource segment with its fit and guidance", () => {
    expect(segments).toHaveLength(sampleUnderstanding.segments.length);
    expect(segments[0]).toMatchObject({ index: 0, fit: "core" });
    expect(segments[0]!.guidance).toBe(samplePlan.segments[0]!.guidance);
  });

  it("falls back to the summary when the plan has no entry", () => {
    const joined = buildStudySegments(sampleUnderstanding.segments, { ...samplePlan, segments: [] });
    expect(joined[2]).toMatchObject({ fit: "useful", guidance: sampleUnderstanding.segments[2]!.summary });
  });
});

describe("segmentAt", () => {
  it("finds the segment under the playhead, clamping at both ends", () => {
    expect(segmentAt(segments, 0)?.index).toBe(0);
    expect(segmentAt(segments, 150)?.index).toBe(1);
    expect(segmentAt(segments, 148.97)?.index).toBe(1);
    expect(segmentAt(segments, 99999)?.index).toBe(segments.length - 1);
    expect(segmentAt([], 10)).toBeNull();
  });
});

describe("skipRun", () => {
  it("jumps past consecutive skippable segments to the next worthwhile one", () => {
    const run = skipRun(segments, 8);
    expect(run.targetIndex).toBe(10);
    expect(run.endsAt).toBe(segments[10]!.start);
  });

  it("lands at the end when only skippable material remains", () => {
    const tail = segments.slice(0, 10);
    expect(skipRun(tail, 8)).toEqual({ endsAt: tail[9]!.end, targetIndex: null });
  });
});

describe("words, not scores", () => {
  it("describes watching in words", () => {
    expect(watchedWords(0)).toBe("Not yet");
    expect(watchedWords(0.3)).toBe("Part-way");
    expect(watchedWords(0.9)).toBe("Watched");
    expect(coveragePhrase(0)).toBe("Not started yet");
    expect(coveragePhrase(0.6)).toBe("About halfway through what matters");
    expect(coveragePhrase(1)).toBe("All of what matters, seen");
  });

  it("is candid about how much of the video is for you", () => {
    expect(worthYourTime(segments)).toMatch(/of the \d+ minutes are worth your time/);
    expect(worthYourTime(segments.map((s) => ({ ...s, fit: "core" as const })))).toMatch(/^All \d+ minutes earn their place$/);
  });

  it("formats spans and lists", () => {
    expect(spanWords(94)).toBe("1m 34s");
    expect(spanWords(48)).toBe("48s");
    expect(spanWords(120)).toBe("2m");
    expect(listWords(["a"])).toBe("a");
    expect(listWords(["a", "b", "c"])).toBe("a, b and c");
  });
});

describe("challengeReadiness", () => {
  const nodes = samplePlan.map.nodes;
  const single = samplePlan.challenges.find((c) => c.id === "single-neuron-story")!;

  it("is not offered before the teaching segments are watched", () => {
    const [first] = challengeReadiness({ plan: samplePlan, segments, coverage: [], nodes });
    expect(first!.ready).toBe(false);
  });

  it("is offered once most of the segments that teach its nodes are watched", () => {
    const wanted = new Set(single.nodeIds);
    const teaching = segments.filter((s) => s.fit !== "skip" && s.conceptIds.some((c) => wanted.has(c)));
    const coverage = teaching.map((s) => [s.start, s.end] as [number, number]);
    const r = challengeReadiness({ plan: samplePlan, segments, coverage, nodes }).find((x) => x.challenge.id === single.id)!;
    expect(r.ready).toBe(true);
    expect(r.watched).toBeCloseTo(1);
    expect(r.segmentIndex).toBe(teaching[teaching.length - 1]!.index);
    expect(r.nodeLabels.length).toBeGreaterThan(0);
  });

  it("falls back to overall coverage when no segment names the challenge's nodes", () => {
    const create = samplePlan.challenges.find((c) => c.id === "explain-pixel-journey")!;
    const all = segments.map((s) => [s.start, s.end] as [number, number]);
    const r = challengeReadiness({ plan: samplePlan, segments, coverage: all, nodes }).find((x) => x.challenge.id === create.id)!;
    expect(r.segmentIndex).toBeNull();
    expect(r.ready).toBe(true);
  });
});

describe("resolveStart", () => {
  it("prefers a link's time", () => {
    expect(resolveStart({ linkT: 481, lastPositionSeconds: 30, duration: 1241 })).toEqual({ startAt: 481, source: "link" });
  });
  it("resumes where the learner left off", () => {
    expect(resolveStart({ linkT: null, lastPositionSeconds: 300, duration: 1241 })).toEqual({ startAt: 300, source: "resume" });
  });
  it("starts from the top when barely begun or already finished", () => {
    expect(resolveStart({ linkT: null, lastPositionSeconds: 2, duration: 1241 }).source).toBe("top");
    expect(resolveStart({ linkT: null, lastPositionSeconds: 1238, duration: 1241 }).source).toBe("top");
  });
});
