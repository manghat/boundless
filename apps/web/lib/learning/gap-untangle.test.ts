import { describe, expect, it } from "vitest";
import { backLinks, gapsToOffer, gapsToUntangle, gapUntangle, untangleGap } from "./gap-untangle";
import { reduce, startUntangle, type UntangleGap, type UntangleState } from "./untangle";
import type { GapType, MapEdge, ResourceSegment, RouteStop } from "./schemas";

const seg = (start: number, end: number, conceptIds: string[]): ResourceSegment => ({
  start,
  end,
  title: "A stretch",
  summary: "",
  kind: "concept",
  conceptIds,
  onScreen: null,
});

const SEGMENTS = [seg(0, 60, ["intro"]), seg(60, 252, ["vectors"]), seg(252, 400, ["attention-scores"]), seg(400, 500, ["dot-product"])];
const EDGES: MapEdge[] = [{ from: "dot-product", to: "attention-scores", type: "prerequisite" }];

const pocket = (over: Partial<{ key: string; type: GapType; nodeId: string | null; title: string }> = {}) => ({
  key: "att_1:gap-1",
  attachmentId: "att_1",
  id: "gap-1",
  nodeId: "dot-product",
  type: "prerequisite" as const,
  title: "Dot products",
  description: "Attention scores are dot products.",
  closureTarget: "Compute one by hand.",
  resourceCriteria: null,
  ...over,
});

describe("untangleGap: a pocket as an Untangle fills it", () => {
  it("a prerequisite gap goes back to where the idea it unlocks first comes up", () => {
    const g = untangleGap(pocket(), { segments: SEGMENTS, edges: EDGES });
    expect(g).toEqual({
      key: "att_1:gap-1",
      kind: "prerequisite",
      title: "Dot products",
      description: "Attention scores are dot products.",
      closureTarget: "Compute one by hand.",
      conceptKey: "dot-product",
      back: { attachmentId: "att_1", at: 252 },
    });
  });

  it("goes back to where the gap's own concept comes up when nothing leans on it", () => {
    expect(untangleGap(pocket({ nodeId: "vectors" }), { segments: SEGMENTS, edges: [] })?.back).toEqual({ attachmentId: "att_1", at: 60 });
  });

  it("has nowhere to go back to when the video never touches it", () => {
    expect(untangleGap(pocket({ type: "coverage", nodeId: "masking" }), { segments: SEGMENTS, edges: [] })?.back).toBeNull();
  });

  it("only Prerequisite and Coverage Gaps can be untangled", () => {
    expect(untangleGap(pocket({ type: "transfer" }), { segments: SEGMENTS, edges: EDGES })).toBeNull();
    expect(untangleGap(pocket({ type: "coverage" }), { segments: SEGMENTS, edges: EDGES })?.kind).toBe("coverage");
  });
});

describe("gapsToUntangle: one Untangle per outcome, pre-filled from its gaps", () => {
  const a = { key: "a" } as UntangleGap;
  const b = { key: "b" } as UntangleGap;
  const c = { key: "c" } as UntangleGap;
  it("puts the tapped gap first and keeps the rest in order", () => {
    expect(gapsToUntangle("b", [a, b, c]).map((g) => g.key)).toEqual(["b", "a", "c"]);
  });
});

const STOP: RouteStop = {
  key: "dot-product",
  label: "Dot product",
  definition: "Multiply and add.",
  why: "Scores are dot products.",
  role: "prerequisite",
  facts: [{ slug: "sum", statement: "A dot product sums pairwise products.", premises: [], hunch: "Guess?" }],
};
const GAPS: UntangleGap[] = [
  { key: "att_1:gap-1", kind: "prerequisite", title: "Dot products", description: "", closureTarget: "", conceptKey: "dot-product", back: { attachmentId: "att_1", at: 252 } },
  { key: "att_1:gap-2", kind: "coverage", title: "Masking", description: "", closureTarget: "", conceptKey: null, back: null },
];

function planned(): UntangleState {
  const s = startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] }, { gaps: GAPS });
  return reduce(s, { type: "route-planned", stops: [STOP] }).state;
}
function taught(): UntangleState {
  let s = reduce(planned(), { type: "confirm-route" }).state;
  s = reduce(s, { type: "hunch", text: "add things" }).state;
  s = reduce(s, { type: "taught", teaching: { fact: "f", because: "b", check: { question: "q" } } as never }).state;
  s = reduce(s, { type: "answer", answer: "a", thinking: "", gut: null }).state;
  return reduce(s, { type: "judged", judgement: { verdict: "it", held: [], missing: [], creditedMove: null, misconception: null, reply: "", quote: null } as never }).state;
}

describe("gapUntangle: how a gap links to its Untangle", () => {
  it("is untangling while its stop is still to teach, and untangled once taught", () => {
    expect(gapUntangle(planned(), "att_1:gap-1")).toEqual({ href: "/o/out_1/untangle/unt_1", status: "untangling" });
    expect(gapUntangle(taught(), "att_1:gap-1")?.status).toBe("untangled");
  });

  it("a gap with no stop of its own is untangled when the Untangle closes", () => {
    expect(gapUntangle(taught(), "att_1:gap-2")?.status).toBe("untangling");
    expect(gapUntangle({ ...taught(), status: "closed" }, "att_1:gap-2")?.status).toBe("untangled");
  });

  it("knows nothing of a gap the Untangle wasn't opened for", () => {
    expect(gapUntangle(planned(), "att_9:gap-1")).toBeNull();
  });
});

describe("backLinks: from the Untangle back to the video", () => {
  it("offers the way back once the gap is untangled, with the moment it unlocks", () => {
    expect(backLinks(planned())).toEqual([]);
    expect(backLinks(taught())).toEqual([{ gapKey: "att_1:gap-1", title: "Dot products", href: "/o/out_1/watch/att_1?t=252", label: "Back to 4:12, it'll land now" }]);
  });
});

describe("gapsToOffer: Untangle it at the right moment while watching", () => {
  it("offers Prerequisite Gaps before watching and Coverage Gaps at the close", () => {
    expect(gapsToOffer(GAPS, "before", {}).map((g) => g.key)).toEqual(["att_1:gap-1"]);
    expect(gapsToOffer(GAPS, "close", {}).map((g) => g.key)).toEqual(["att_1:gap-2"]);
  });

  it("stops offering a gap once it's untangled", () => {
    expect(gapsToOffer(GAPS, "before", { "att_1:gap-1": { href: "/x", status: "untangled" } })).toEqual([]);
    expect(gapsToOffer(GAPS, "before", { "att_1:gap-1": { href: "/x", status: "untangling" } })).toHaveLength(1);
  });
});
