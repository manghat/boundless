import { describe, expect, it } from "vitest";
import { coveringAttachment, focusPlan, gapKey, outsideWindowGuidance, overlap, withFocusedWindowsFirst } from "./focus";
import { mergeMaps } from "./map";
import type { AttachmentFocus, MapNode, OutcomePlan, QueueItem, ResourceSegment } from "./schemas";

const seg = (start: number, end: number): ResourceSegment => ({ start, end, title: `${start}`, summary: "", kind: "concept", conceptIds: [], onScreen: null });
const segments = [seg(0, 60), seg(60, 190), seg(190, 400), seg(400, 600)];

const node = (id: string, extra: Partial<MapNode> = {}): MapNode => ({
  id, label: id, description: "", role: "core", bloom: "understand", coverage: "not-covered", ...extra,
});

const item = (id: string, segmentIndex: number | null, kind: QueueItem["kind"] = "watch"): QueueItem => ({
  id, kind, title: id, why: "", segmentIndex, nodeIds: [], gapId: null, challengeId: null, minutes: 3,
});

const focus: AttachmentFocus = {
  sourceAttachmentId: "att_a",
  gapId: "gap-1",
  candidateId: "cand_1",
  gap: { title: "Chain rule intuition", closureTarget: "Explain why local gradients multiply", nodeId: "chain-rule" },
  window: { start: 190, end: 400 },
};

const plan: OutcomePlan = {
  fit: { verdict: "partial", headline: "", rationale: "", confidence: "fairly-sure", salvage: null },
  segments: [
    { index: 0, fit: "skip", guidance: "Just the intro." },
    { index: 1, fit: "useful", guidance: "Nice setup." },
    { index: 2, fit: "core", guidance: "This is it." },
    { index: 3, fit: "core", guidance: "Bonus material." },
  ],
  map: { nodes: [node("goal", { role: "goal", coverage: "covered" }), node("chain-rule"), node("other")], edges: [] },
  gaps: [],
  queue: [item("intro", 1), item("reflect", null, "reflect"), item("window", 2), item("bonus", 3)],
  challenges: [],
};

describe("overlap", () => {
  it("counts only the seconds inside the window", () => {
    expect(overlap(seg(100, 250), { start: 190, end: 400 })).toBe(60);
    expect(overlap(seg(0, 190), { start: 190, end: 400 })).toBe(0);
  });
});

describe("focusPlan", () => {
  const out = focusPlan(plan, segments, focus);

  it("defaults segments outside the window to skip, with an honest reason", () => {
    expect(out.segments.map((s) => s.fit)).toEqual(["skip", "skip", "core", "skip"]);
    expect(out.segments[1]!.guidance).toBe(outsideWindowGuidance(focus.window));
    expect(out.segments[1]!.guidance).toContain("3:10–6:40");
  });

  it("keeps the model's own reason when it already chose to skip", () => {
    expect(out.segments[0]!.guidance).toBe("Just the intro.");
  });

  it("keeps segments that touch the window as the model judged them", () => {
    const partial = focusPlan(plan, segments, { ...focus, window: { start: 150, end: 300 } });
    expect(partial.segments.map((s) => s.fit)).toEqual(["skip", "useful", "core", "skip"]);
  });

  it("leads the queue with the window, keeping everything else in order", () => {
    expect(out.queue.map((q) => q.id)).toEqual(["window", "intro", "reflect", "bonus"]);
  });

  it("marks the gap's node at least partly covered, and never downgrades it", () => {
    expect(out.map.nodes.find((n) => n.id === "chain-rule")?.coverage).toBe("partial");
    expect(out.map.nodes.find((n) => n.id === "other")?.coverage).toBe("not-covered");
    const covered = focusPlan({ ...plan, map: { nodes: [node("chain-rule", { coverage: "covered" })], edges: [] } }, segments, focus);
    expect(covered.map.nodes[0]?.coverage).toBe("covered");
  });

  it("turns the gap's dashed node covered once merged into the outcome's map", () => {
    const merged = mergeMaps({ nodes: [node("goal", { role: "goal" }), node("chain-rule")], edges: [] }, out.map);
    expect(merged.nodes.find((n) => n.id === "chain-rule")?.coverage).toBe("partial");
  });

  it("leaves the plan alone when the window covers everything", () => {
    const all = focusPlan(plan, segments, { ...focus, window: { start: 0, end: 600 } });
    expect(all.segments).toEqual(plan.segments);
  });
});

describe("gap identity", () => {
  it("scopes a gap id by the attachment whose plan raised it", () => {
    expect(gapKey("att_a", "gap-1")).not.toBe(gapKey("att_b", "gap-1"));
  });

  it("finds the attachment added to close a gap, only for the right plan", () => {
    const atts = [{ id: "att_a", focus: null }, { id: "att_c", focus }];
    expect(coveringAttachment(atts, "att_a", "gap-1")?.id).toBe("att_c");
    expect(coveringAttachment(atts, "att_b", "gap-1")).toBeUndefined();
    expect(coveringAttachment(atts, "att_a", "gap-2")).toBeUndefined();
  });
});

describe("withFocusedWindowsFirst", () => {
  const entry = (attachmentId: string | null, key: string, segmentIndex: number | null) => ({ key, attachmentId, item: { segmentIndex } });
  const attachments = [
    { id: "att_a", focus: null, segments },
    { id: "att_b", focus, segments },
  ];

  it("puts a focused attachment's window ahead of earlier attachments' items", () => {
    const queue = [
      entry("att_a", "a1", 0),
      entry("att_a", "a2", 1),
      entry("att_a", "a3", 2),
      entry("att_a", "a4", 3),
      entry("att_b", "b-window", 2),
      entry("att_b", "b-reflect", null),
      entry("att_b", "b-outside", 3),
    ];
    expect(withFocusedWindowsFirst(queue, attachments).map((e) => e.key)).toEqual(["b-window", "a1", "a2", "a3", "a4", "b-reflect", "b-outside"]);
  });

  it("leaves the queue alone with nothing focused", () => {
    const queue = [entry("att_a", "a1", 2), entry(null, "loose", 2), entry("att_a", "a2", 0)];
    expect(withFocusedWindowsFirst(queue, [{ id: "att_a", focus: null, segments }]).map((e) => e.key)).toEqual(["a1", "loose", "a2"]);
  });
});
