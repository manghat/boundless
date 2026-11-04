import { describe, expect, it } from "vitest";
import { samplePlan, sampleUnderstanding } from "@/lib/learning/fixtures";
import {
  foundByBroadly,
  coverageWords,
  friendlyError,
  isQueueItemDone,
  mapSignature,
  recentlyUpdated,
  stagesOf,
  viewOfPlan,
  worthTime,
  type PartialPlan,
  type QueueView,
} from "./derive";

const challenge = samplePlan.challenges[0]!;

describe("viewOfPlan", () => {
  it("renders a saved plan as-is", () => {
    const v = viewOfPlan({ saved: samplePlan });
    expect(v.fit?.headline).toBe(samplePlan.fit.headline);
    expect(v.segments).toHaveLength(samplePlan.segments.length);
    expect(v.queue).toHaveLength(samplePlan.queue.length);
    expect(v.nodes).toHaveLength(samplePlan.map.nodes.length);
    expect(v.challenges).toHaveLength(samplePlan.challenges.length);
  });

  it("is safe on an empty or barely-started stream", () => {
    expect(viewOfPlan({ saved: null, streamed: undefined }).fit).toBeNull();
    const v = viewOfPlan({ saved: null, streamed: { fit: { verdict: "str" as never } } });
    expect(v.fit?.verdict).toBe("str");
    expect(v.fit?.headline).toBeUndefined();
    expect(v.arrived.fit).toBe(true);
    expect(v.arrived.map).toBe(false);
  });

  it("keeps the saved fit on screen until a refreshed headline starts to arrive", () => {
    const early = viewOfPlan({ saved: samplePlan, streamed: { fit: { verdict: "low" } } });
    expect(early.fit?.headline).toBe(samplePlan.fit.headline);
    const later = viewOfPlan({ saved: samplePlan, streamed: { fit: { verdict: "low", headline: "Ha" } } });
    expect(later.fit?.headline).toBe("Ha");
  });

  it("only draws nodes and edges that are complete", () => {
    const streamed: PartialPlan = {
      map: {
        nodes: [
          { id: "a", label: "A", description: "d", role: "core", bloom: "apply", coverage: "covered" },
          { id: "b", label: "B", description: "typing…" },
        ],
        edges: [{ from: "a", to: "b" }],
      },
    };
    const v = viewOfPlan({ saved: null, streamed });
    expect(v.nodes.map((n) => n.id)).toEqual(["a"]);
    expect(v.edges).toEqual([]);
  });

  it("ignores segment calls whose fit is still a half-typed word", () => {
    const v = viewOfPlan({
      saved: null,
      streamed: { segments: [{ index: 0, fit: "core", guidance: "Notice" }, { index: 1, fit: "us" as never }] },
    });
    expect(v.segments).toEqual([{ index: 0, fit: "core", guidance: "Notice" }]);
  });

  it("keeps the nodes a segment teaches, but only once they have finished arriving", () => {
    const saved = viewOfPlan({ saved: { ...samplePlan, segments: [{ index: 0, fit: "core", guidance: "g", nodeIds: ["a", "b"] }] } });
    expect(saved.segments[0]?.nodeIds).toEqual(["a", "b"]);
    // Mid-stream, the last id may be half-typed ("multivar…") until guidance, which follows it, begins.
    const typing = viewOfPlan({ saved: null, streamed: { segments: [{ index: 0, fit: "core", nodeIds: ["a", "multivar"] }] } });
    expect(typing.segments[0]?.nodeIds).toBeUndefined();
    const whole = viewOfPlan({ saved: null, streamed: { segments: [{ index: 0, fit: "core", nodeIds: ["a", "multivariate"], guidance: "N" }] } });
    expect(whole.segments[0]?.nodeIds).toEqual(["a", "multivariate"]);
    const done = viewOfPlan({ saved: null, streamed: { segments: [{ index: 0, fit: "core", nodeIds: ["a"] }] }, done: true });
    expect(done.segments[0]?.nodeIds).toEqual(["a"]);
  });

  it("shows a queue item as it types, but never offers a challenge before it is whole", () => {
    const streaming: PartialPlan = {
      queue: [{ id: "q1", kind: "watch", title: "Watch the", segmentIndex: 1 }],
      challenges: [challenge, { id: "c2", kind: "apply", title: "Half" }],
    };
    const v = viewOfPlan({ saved: null, streamed: streaming, done: false });
    expect(v.queue[0]).toMatchObject({ id: "q1", title: "Watch the", segmentIndex: 1, challengeId: null });
    expect(v.challenges.map((c) => c.id)).toEqual([challenge.id]);

    const finished = viewOfPlan({ saved: null, streamed: { challenges: [challenge] }, done: true });
    expect(finished.challenges).toHaveLength(1);
  });

  it("holds the final streamed challenge back until the stream is done", () => {
    const v = viewOfPlan({ saved: null, streamed: { challenges: [challenge] }, done: false });
    expect(v.challenges).toEqual([]);
  });
});

describe("stagesOf", () => {
  it("marks the latest section as active and earlier ones done", () => {
    const stages = stagesOf({ fit: { verdict: "strong" }, segments: [{ index: 0 }], map: { nodes: [] } } as PartialPlan, false);
    expect(stages.map((s) => s.state)).toEqual(["done", "done", "active", "waiting", "waiting", "waiting"]);
  });
  it("starts on the first stage and ends with everything done", () => {
    expect(stagesOf(undefined, false)[0]?.state).toBe("active");
    expect(stagesOf(samplePlan, true).every((s) => s.state === "done")).toBe(true);
  });
});

describe("isQueueItemDone", () => {
  const seg = sampleUnderstanding.segments[1]!;
  const base: Omit<QueueView, "kind"> = { id: "q", title: "t", segmentIndex: 1, nodeIds: [], gapId: null, challengeId: null };
  const ctx = (coverage: [number, number][], lastPositionSeconds = 0, evidence: { challengeId: string | null; assessed: boolean }[] = []) => ({
    segments: sampleUnderstanding.segments,
    coverage,
    lastPositionSeconds,
    evidence,
  });

  it("treats a watch item as seen once most of its segment is covered", () => {
    expect(isQueueItemDone({ ...base, kind: "watch" }, ctx([[seg.start, seg.start + (seg.end - seg.start) * 0.3]]))).toBe(false);
    expect(isQueueItemDone({ ...base, kind: "watch" }, ctx([[seg.start, seg.end]]))).toBe(true);
  });
  it("treats skip-ahead as done once the playhead is past the segment", () => {
    expect(isQueueItemDone({ ...base, kind: "skip-ahead" }, ctx([], seg.end - 5))).toBe(false);
    expect(isQueueItemDone({ ...base, kind: "skip-ahead" }, ctx([], seg.end + 1))).toBe(true);
  });
  it("treats a challenge item as done only when an assessment exists", () => {
    const item: QueueView = { ...base, kind: "reflect", segmentIndex: null, challengeId: "c1" };
    expect(isQueueItemDone(item, ctx([], 0, [{ challengeId: "c1", assessed: false }]))).toBe(false);
    expect(isQueueItemDone(item, ctx([], 0, [{ challengeId: "c1", assessed: true }]))).toBe(true);
  });
});

describe("words, not numbers", () => {
  it("describes coverage as a phrase", () => {
    expect(coverageWords(0)).toBe("Not watched yet");
    expect(coverageWords(0.45)).toBe("A good way in");
    expect(coverageWords(1)).toBe("All the good parts, seen");
  });

  it("computes the worth-your-time arithmetic from segment fit", () => {
    const segs = [
      { ...sampleUnderstanding.segments[0]!, start: 0, end: 60 },
      { ...sampleUnderstanding.segments[1]!, start: 60, end: 180 },
    ];
    expect(
      worthTime(
        [
          { index: 0, fit: "skip" },
          { index: 1, fit: "core" },
        ],
        segs,
      ),
    ).toEqual({ worth: 120, total: 180 });
    expect(worthTime([], segs)).toBeNull();
  });
});

describe("friendlyError", () => {
  it("unwraps the route error body", () => {
    expect(friendlyError(new Error('{"error":"Broadly is still reading this resource."}'))).toBe("Broadly is still reading this resource.");
  });
  it("is kind about network failures and long internal messages", () => {
    expect(friendlyError(new Error("Failed to fetch"))).toMatch(/couldn't reach/i);
    expect(friendlyError(new Error("x".repeat(400)))).toMatch(/slipped/i);
    expect(friendlyError(undefined)).toMatch(/slipped/i);
  });
});

describe("map helpers", () => {
  it("keeps the same signature while only text changes, and a new one when ideas arrive", () => {
    const a = samplePlan.map.nodes;
    const b = a.map((n) => ({ ...n, description: n.description + " more" }));
    expect(mapSignature(a, samplePlan.map.edges)).toBe(mapSignature(b, samplePlan.map.edges));
    expect(mapSignature(a.slice(1), [])).not.toBe(mapSignature(a, []));
  });

  it("finds nodes the learner moved in the last minute", () => {
    const now = Date.parse("2026-10-19T12:00:00Z");
    const ids = recentlyUpdated(
      {
        fresh: { state: "demonstrated", evidenceIds: ["e"], updatedAt: "2026-10-19T11:59:40Z" },
        old: { state: "engaged", evidenceIds: [], updatedAt: "2026-10-19T09:00:00Z" },
      },
      now,
    );
    expect(ids).toEqual(["fresh"]);
  });
});

describe("foundByBroadly", () => {
  it("marks an attachment from a Resource Candidate, and not one the learner brought", () => {
    expect(foundByBroadly({ focus: { candidateId: "cand_1" } })).toBe(true);
    expect(foundByBroadly({ focus: { candidateId: null } })).toBe(false);
    expect(foundByBroadly({ focus: null })).toBe(false);
  });
});
