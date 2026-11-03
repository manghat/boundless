import { describe, expect, it } from "vitest";
import type { EvidenceAssessment, ResourceSegment } from "./schemas";
import { gapTargetHash } from "./finder";
import { MAX_REPAIRS_PER_READ, offersFinder, recheckClears, repairFinderTarget, repairQueueItems, repairsToCreate, teachingSegment, teachingSourcesOf, withRepairsFirst, type TeachingSource } from "./repairs";

const seg = (start: number, end: number, conceptIds: string[]): ResourceSegment => ({
  start,
  end,
  title: `${start}-${end}`,
  summary: "",
  kind: "concept",
  conceptIds,
  onScreen: null,
});

const assessment = (over: Partial<EvidenceAssessment> = {}): EvidenceAssessment => ({
  headline: "h",
  demonstrated: [],
  rubric: [],
  misconceptions: [],
  proposedUpdates: [],
  nextStep: "n",
  ...over,
});

const m = (nodeId: string | null, belief = "b", repair = "r") => ({ nodeId, belief, repair });

describe("repairsToCreate", () => {
  it("keeps one open repair per node", () => {
    const out = repairsToCreate([m("a"), m("a", "other"), m("b")], [{ nodeId: "b", belief: "old" }]);
    expect(out.map((x) => x.nodeId)).toEqual(["a"]);
  });

  it("dedupes nodeless repairs by belief, ignoring case and spacing", () => {
    const out = repairsToCreate([m(null, "Weights  are fixed"), m(null, "weights are fixed"), m(null, "Bias is optional")], [{ nodeId: null, belief: "bias is optional" }]);
    expect(out.map((x) => x.belief)).toEqual(["Weights  are fixed"]);
  });

  it("drops empty entries and caps how many one read creates", () => {
    expect(repairsToCreate([m("a", " "), m("b", "x", "")], [])).toEqual([]);
    const many = ["a", "b", "c", "d", "e"].map((id) => m(id));
    expect(repairsToCreate(many, [])).toHaveLength(MAX_REPAIRS_PER_READ);
  });
});

describe("recheckClears", () => {
  it("clears a node repair only when the node is shown solidly", () => {
    const shown = (strength: "emerging" | "solid" | "strong", nodeId = "a") => assessment({ demonstrated: [{ nodeId, strength, quote: "q" }] });
    expect(recheckClears({ nodeId: "a" }, shown("solid"))).toBe(true);
    expect(recheckClears({ nodeId: "a" }, shown("strong"))).toBe(true);
    expect(recheckClears({ nodeId: "a" }, shown("emerging"))).toBe(false);
    expect(recheckClears({ nodeId: "a" }, shown("strong", "b"))).toBe(false);
  });

  it("clears a nodeless repair when something is shown and nothing new is suspected", () => {
    const shown = assessment({ rubric: [{ criterion: "c", status: "shown", note: "n" }] });
    expect(recheckClears({ nodeId: null }, shown)).toBe(true);
    expect(recheckClears({ nodeId: null }, { ...shown, misconceptions: [m(null)] })).toBe(false);
    expect(recheckClears({ nodeId: null }, assessment())).toBe(false);
  });
});

describe("teachingSegment", () => {
  const sources: TeachingSource[] = [
    {
      attachmentId: "att-1",
      resourceTitle: "One",
      plan: { segments: [{ index: 0, fit: "useful" }, { index: 1, fit: "skip" }, { index: 2, fit: "core" }] },
      segments: [seg(0, 60, ["a"]), seg(60, 120, ["a"]), seg(120, 240, ["a", "b", "c"])],
    },
    {
      attachmentId: "att-2",
      resourceTitle: "Two",
      plan: { segments: [{ index: 0, fit: "core" }, { index: 1, fit: "core" }] },
      segments: [seg(0, 90, ["a", "b"]), seg(90, 200, ["z"])],
    },
  ];

  it("prefers core, then the most focused segment, never a skip", () => {
    expect(teachingSegment("a", sources)).toMatchObject({ attachmentId: "att-2", index: 0, resourceTitle: "Two" });
  });

  it("falls back to useful segments when nothing core teaches it", () => {
    const onlyUseful = [{ ...sources[0]!, plan: { segments: [{ index: 0, fit: "useful" as const }, { index: 1, fit: "skip" as const }] } }];
    expect(teachingSegment("a", onlyUseful)).toMatchObject({ attachmentId: "att-1", index: 0 });
  });

  it("breaks ties by attachment then timeline order", () => {
    const twin = { ...sources[1]!, attachmentId: "att-3" };
    expect(teachingSegment("b", [sources[1]!, twin])?.attachmentId).toBe("att-2");
    const sameRes: TeachingSource = { attachmentId: "x", resourceTitle: "X", plan: { segments: [{ index: 0, fit: "core" }, { index: 1, fit: "core" }] }, segments: [seg(0, 1, ["q"]), seg(1, 2, ["q"])] };
    expect(teachingSegment("q", [sameRes])?.index).toBe(0);
  });

  it("is null without a node, a plan, or a teaching segment", () => {
    expect(teachingSegment(null, sources)).toBeNull();
    expect(teachingSegment("a", [{ ...sources[0]!, plan: null }])).toBeNull();
    expect(teachingSegment("nowhere", sources)).toBeNull();
  });

  describe("through plan coverage, when resource concept ids differ from map node ids", () => {
    const video = (coverage: "covered" | "partial" | "not-covered"): TeachingSource => ({
      attachmentId: "att-bp",
      resourceTitle: "Backpropagation calculus",
      plan: {
        segments: [{ index: 0, fit: "skip" }, { index: 1, fit: "useful" }, { index: 2, fit: "core" }, { index: 3, fit: "core" }],
        nodes: [{ id: "multivariate-chain-rule", coverage }],
      },
      segments: [seg(0, 30, ["intro"]), seg(30, 90, ["cost"]), seg(90, 200, ["chain-rule-many-paths"]), seg(200, 300, ["sensitivity"])],
    });

    it("points at the first core segment of a resource whose plan covers the node", () => {
      expect(teachingSegment("multivariate-chain-rule", [video("covered")])).toMatchObject({ attachmentId: "att-bp", index: 2, resourceTitle: "Backpropagation calculus" });
      expect(teachingSegment("multivariate-chain-rule", [video("partial")])?.index).toBe(2);
      expect(offersFinder({ nodeId: "multivariate-chain-rule" }, [video("covered")])).toBe(false);
    });

    it("still prefers a segment tagged with the node itself", () => {
      const tagged: TeachingSource = { ...video("covered"), attachmentId: "att-t", plan: { segments: [{ index: 0, fit: "useful" }] }, segments: [seg(0, 60, ["multivariate-chain-rule"])] };
      expect(teachingSegment("multivariate-chain-rule", [video("covered"), tagged])?.attachmentId).toBe("att-t");
    });

    it("offers the finder when the plan says the resource doesn't cover the node", () => {
      expect(teachingSegment("multivariate-chain-rule", [video("not-covered")])).toBeNull();
      expect(offersFinder({ nodeId: "multivariate-chain-rule" }, [video("not-covered")])).toBe(true);
      expect(offersFinder({ nodeId: "something-else" }, [video("covered")])).toBe(true);
    });
  });

  describe("through the plan's own word on which nodes a segment teaches", () => {
    // A long video: the plan covers the node, and says segment 3 is where it is taught.
    const video = (nodeIds: Record<number, string[]> = {}): TeachingSource => ({
      attachmentId: "att-bp",
      resourceTitle: "Backpropagation calculus",
      plan: {
        segments: [0, 1, 2, 3, 4].map((index) => ({ index, fit: index === 0 ? ("skip" as const) : index === 3 ? ("useful" as const) : ("core" as const), nodeIds: nodeIds[index] })),
        nodes: [{ id: "multivariate-chain-rule", coverage: "covered" }],
      },
      segments: [seg(0, 30, ["intro"]), seg(30, 90, ["cost"]), seg(90, 200, ["one-path"]), seg(200, 300, ["many-paths"]), seg(300, 400, ["sensitivity"])],
    });

    it("points at the segment the plan says teaches the node, ahead of an earlier core one", () => {
      expect(teachingSegment("multivariate-chain-rule", [video({ 3: ["multivariate-chain-rule"] })])?.index).toBe(3);
    });

    it("beats a segment tagged with the node in the resource's concepts", () => {
      const tagged: TeachingSource = { attachmentId: "att-t", resourceTitle: "T", plan: { segments: [{ index: 0, fit: "core" }] }, segments: [seg(0, 60, ["multivariate-chain-rule"])] };
      expect(teachingSegment("multivariate-chain-rule", [tagged, video({ 3: ["multivariate-chain-rule"] })])).toMatchObject({ attachmentId: "att-bp", index: 3 });
    });

    it("among segments the plan names, prefers core, then the most focused, then timeline order", () => {
      expect(teachingSegment("multivariate-chain-rule", [video({ 3: ["multivariate-chain-rule"], 4: ["multivariate-chain-rule"] })])?.index).toBe(4);
      expect(teachingSegment("multivariate-chain-rule", [video({ 2: ["multivariate-chain-rule", "cost"], 4: ["multivariate-chain-rule"] })])?.index).toBe(4);
      expect(teachingSegment("multivariate-chain-rule", [video({ 2: ["multivariate-chain-rule"], 4: ["multivariate-chain-rule"] })])?.index).toBe(2);
    });

    it("never points at a skip, even when the plan names the node on it", () => {
      expect(teachingSegment("multivariate-chain-rule", [video({ 0: ["multivariate-chain-rule"] })])?.index).toBe(1);
    });

    it("keeps today's order when no segment names the node", () => {
      expect(teachingSegment("multivariate-chain-rule", [video({ 3: ["something-else"] })])?.index).toBe(1);
      expect(teachingSegment("multivariate-chain-rule", [video()])?.index).toBe(1);
    });

    it("comes through teachingSourcesOf from a stored plan", () => {
      const [src] = teachingSourcesOf([
        {
          id: "att-bp",
          plan: { segments: [{ index: 0, fit: "core", guidance: "g", nodeIds: ["n"] }, { index: 1, fit: "core", guidance: "g" }], map: { nodes: [], edges: [] } },
          resource: { title: "R", understanding: { segments: [seg(0, 60, ["x"]), seg(60, 120, ["y"])] } },
        },
      ]);
      expect(teachingSegment("n", [src!])?.index).toBe(0);
    });
  });
});

describe("offersFinder", () => {
  const source = (fit: "core" | "useful" | "skip", conceptIds: string[]): TeachingSource => ({
    attachmentId: "att-1",
    resourceTitle: "One",
    plan: { segments: [{ index: 0, fit }] },
    segments: [seg(0, 60, conceptIds)],
  });

  it("stays quiet when an attached segment teaches the node", () => {
    expect(offersFinder({ nodeId: "a" }, [source("core", ["a"])])).toBe(false);
    expect(offersFinder({ nodeId: "a" }, [source("useful", ["a", "b"])])).toBe(false);
  });

  it("offers the finder when the only segment on the node is a skip", () => {
    expect(offersFinder({ nodeId: "a" }, [source("skip", ["a"])])).toBe(true);
  });

  it("offers the finder when nothing attached touches the node, or nothing is planned yet", () => {
    expect(offersFinder({ nodeId: "a" }, [source("core", ["b"])])).toBe(true);
    expect(offersFinder({ nodeId: "a" }, [{ ...source("core", ["a"]), plan: null }])).toBe(true);
    expect(offersFinder({ nodeId: "a" }, [])).toBe(true);
  });

  it("offers the finder for a repair with no node to look for", () => {
    expect(offersFinder({ nodeId: null }, [source("core", ["a"])])).toBe(true);
  });
});

describe("repairFinderTarget", () => {
  const repair = { nodeId: "a", belief: "Weights never change after setup", activity: "Watch one weight update during a training step." };

  it("aims at the activity and keeps the belief out of what the learner sees", () => {
    const t = repairFinderTarget(repair, "Gradient descent");
    expect(t.closureTarget).toBe(repair.activity);
    expect(t.title).toContain("Gradient descent");
    expect(t.description).toContain(repair.belief);
    expect(t.resourceCriteria).not.toContain(repair.belief);
    expect(t.nodeId).toBe("a");
  });

  it("has a stable fingerprint, so a saved run is reused", () => {
    expect(gapTargetHash(repairFinderTarget(repair, "Gradient descent"))).toBe(gapTargetHash(repairFinderTarget({ ...repair }, "Gradient descent")));
    expect(repairFinderTarget({ ...repair, nodeId: null }, null).title).toBe("A fresh look at this idea");
  });
});

describe("repairQueueItems", () => {
  const repair = { id: "rep_1", nodeId: "a", activity: "Sketch the forward pass for one pixel." };

  it("looks at the teaching segment first, then a two-minute re-check through the repair id", () => {
    const items = repairQueueItems(repair, "Activations", { attachmentId: "att-1", resourceTitle: "One", index: 2, segment: seg(120, 240, ["a"]) });
    expect(items.map((i) => [i.step, i.kind])).toEqual([
      ["look", "repair"],
      ["recheck", "repair"],
    ]);
    expect(items[0]).toMatchObject({ segmentIndex: 2, minutes: 2, why: repair.activity, attachmentId: "att-1", challengeId: null });
    expect(items[1]).toMatchObject({ challengeId: "rep_1", minutes: 2, segmentIndex: null, nodeIds: ["a"] });
    expect(items[0]!.title).toContain("Activations");
  });

  it("is just the re-check (carrying the activity) when nothing attached teaches the idea", () => {
    const items = repairQueueItems({ ...repair, nodeId: null }, null, null);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ step: "recheck", attachmentId: null, nodeIds: [] });
    expect(items[0]!.why).toContain(repair.activity);
    expect(items[0]!.title).toContain("this idea");
  });

  it("never phrases a repair as being wrong", () => {
    const text = repairQueueItems(repair, "Activations", null)
      .flatMap((i) => [i.title, i.why])
      .join(" ");
    expect(text).not.toMatch(/wrong|mistake|incorrect|misconception/i);
  });
});

describe("withRepairsFirst", () => {
  it("puts open repair steps ahead of the plan's own steps, keeping both orders", () => {
    expect(withRepairsFirst(["r1:look", "r1:recheck", "r2:recheck"], ["p1", "p2"])).toEqual(["r1:look", "r1:recheck", "r2:recheck", "p1", "p2"]);
    expect(withRepairsFirst([], ["p1"])).toEqual(["p1"]);
  });
});
