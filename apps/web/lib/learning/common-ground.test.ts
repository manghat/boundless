import { describe, expect, it } from "vitest";
import { clusterCommonIdeas, type PairVerdict, type VideoConcept } from "./common-ground";

/** A video concept `video/slug`, embedded along `dir` (2-D, so closeness is easy to read). */
function vc(key: string, opts: { role?: VideoConcept["role"]; video?: number; dir?: [number, number] } = {}): VideoConcept {
  const [externalId, slug] = key.split("/") as [string, string];
  return {
    key,
    externalId,
    slug,
    label: slug,
    description: `${slug}.`,
    role: opts.role ?? "core",
    videoAt: new Date(Date.UTC(2026, 9, 1, 0, opts.video ?? Number(externalId.replace(/\D/g, "") || 0))).toISOString(),
    embedding: { model: "m", vector: opts.dir ?? [1, 0] },
  };
}
const same = (a: string, b: string, grain: PairVerdict["grain"] = "same"): PairVerdict => ({ aKey: a, bKey: b, verdict: "same", grain, by: "model" });
const not = (a: string, b: string, verdict: PairVerdict["verdict"] = "different"): PairVerdict => ({ aKey: a, bKey: b, verdict, grain: "same", by: "model" });

const ideasOf = (r: ReturnType<typeof clusterCommonIdeas>) => r.ideas.map((i) => [i.centre, [...i.members].sort()]);

describe("centre clustering", () => {
  it("joins concepts judged the same at the same grain around the one with most edges", () => {
    const concepts = [vc("v1/gd"), vc("v2/gd"), vc("v3/gd"), vc("v4/sgd")];
    const r = clusterCommonIdeas(concepts, [same("v1/gd", "v2/gd"), same("v2/gd", "v3/gd"), same("v1/gd", "v3/gd"), same("v4/sgd", "v1/gd", "a-narrower")]);
    expect(ideasOf(r)).toEqual([["v1/gd", ["v1/gd", "v2/gd", "v3/gd"]]]);
    expect(r.recheck).toEqual([]);
  });

  it("never chains: A≈B and B≈C don't make A≈C, and C is re-checked against the centre", () => {
    const concepts = [vc("v1/a"), vc("v2/b"), vc("v3/c"), vc("v4/d"), vc("v5/e")];
    // b has the most edges (a, d, e), so it is the centre; c's only edge is to member a.
    const r = clusterCommonIdeas(concepts, [same("v1/a", "v2/b"), same("v2/b", "v4/d"), same("v2/b", "v5/e"), same("v1/a", "v3/c")]);
    expect(ideasOf(r)).toEqual([["v2/b", ["v1/a", "v2/b", "v4/d", "v5/e"]]]);
    expect(r.recheck).toEqual([{ aKey: "v2/b", bKey: "v3/c" }]);
  });

  it("a member-only concept joins the centre's Common Idea when the re-check says same, and stays out otherwise", () => {
    const concepts = [vc("v1/a"), vc("v2/b"), vc("v3/c"), vc("v4/d"), vc("v5/e")];
    const base = [same("v1/a", "v2/b"), same("v2/b", "v4/d"), same("v2/b", "v5/e"), same("v1/a", "v3/c")];
    expect(ideasOf(clusterCommonIdeas(concepts, [...base, same("v2/b", "v3/c")]))).toEqual([["v2/b", ["v1/a", "v2/b", "v3/c", "v4/d", "v5/e"]]]);
    const no = clusterCommonIdeas(concepts, [...base, not("v2/b", "v3/c", "unsure")]);
    expect(ideasOf(no)).toEqual([["v2/b", ["v1/a", "v2/b", "v4/d", "v5/e"]]]);
    expect(no.recheck).toEqual([]);
  });

  it("only same at the same grain joins: different, unsure and narrower never do, and there are no singletons", () => {
    const concepts = [vc("v1/a"), vc("v2/b"), vc("v3/c"), vc("v4/d")];
    const r = clusterCommonIdeas(concepts, [not("v1/a", "v2/b"), not("v1/a", "v3/c", "unsure"), same("v1/a", "v4/d", "b-narrower")]);
    expect(r.ideas).toEqual([]);
  });

  it("ties go to a core concept, then the earliest understood video", () => {
    const pair = clusterCommonIdeas([vc("v1/a", { role: "supporting" }), vc("v2/b")], [same("v1/a", "v2/b")]);
    expect(pair.ideas[0]!.centre).toBe("v2/b");
    const early = clusterCommonIdeas([vc("v5/a", { video: 9 }), vc("v6/b", { video: 3 })], [same("v5/a", "v6/b")]);
    expect(early.ideas[0]!.centre).toBe("v6/b");
  });

  it("holds at most one concept per video: core first, then closeness to the centre", () => {
    const concepts = [vc("v1/c", { dir: [1, 0] }), vc("v2/x", { role: "supporting", dir: [1, 0] }), vc("v2/y", { dir: [0.5, 1] }), vc("v3/z", { dir: [1, 0.05] }), vc("v3/w", { dir: [1, 0.6] })];
    const r = clusterCommonIdeas(concepts, [same("v1/c", "v2/x"), same("v1/c", "v2/y"), same("v1/c", "v3/z"), same("v1/c", "v3/w")]);
    expect(ideasOf(r)[0]).toEqual(["v1/c", ["v1/c", "v2/y", "v3/z"]]);
  });

  it("a concept belongs to at most one Common Idea", () => {
    const concepts = [vc("v1/a"), vc("v2/b"), vc("v3/c"), vc("v4/d"), vc("v5/e")];
    const r = clusterCommonIdeas(concepts, [same("v1/a", "v2/b"), same("v1/a", "v3/c"), same("v4/d", "v5/e"), same("v4/d", "v3/c")]);
    const members = r.ideas.flatMap((i) => i.members);
    expect(new Set(members).size).toBe(members.length);
    expect(ideasOf(r)).toEqual([
      ["v1/a", ["v1/a", "v2/b", "v3/c"]],
      ["v4/d", ["v4/d", "v5/e"]],
    ]);
  });

  it("an owner verdict is just a verdict: retire splits, promote joins", () => {
    const concepts = [vc("v1/a"), vc("v2/b"), vc("v3/c")];
    const owner = (v: PairVerdict): PairVerdict => ({ ...v, by: "owner" });
    expect(ideasOf(clusterCommonIdeas(concepts, [same("v1/a", "v2/b"), owner(same("v1/a", "v3/c"))]))).toEqual([["v1/a", ["v1/a", "v2/b", "v3/c"]]]);
  });
});

describe("flags", () => {
  it("flags a member far from its centre, and the Common Idea stays in use", () => {
    const r = clusterCommonIdeas([vc("v1/a", { dir: [1, 0] }), vc("v2/b", { dir: [1, 1] })], [same("v1/a", "v2/b")]);
    expect(r.ideas).toHaveLength(1);
    expect(r.flags).toEqual({ "v2/b": "far-from-centre" });
  });

  it("flags a concept judged the same as two different centres", () => {
    const concepts = [vc("v1/a"), vc("v2/b"), vc("v3/c"), vc("v4/d"), vc("v5/e"), vc("v6/x")];
    const r = clusterCommonIdeas(concepts, [same("v1/a", "v2/b"), same("v1/a", "v3/c"), same("v4/d", "v5/e"), same("v4/d", "v6/x"), same("v1/a", "v6/x")]);
    expect(r.flags["v6/x"]).toBe("two-centres");
  });

  it("flags a Common Idea that gained 10 or more members since the last rebuild, but not on the first", () => {
    const concepts = Array.from({ length: 12 }, (_, i) => vc(`v${i + 1}/a`));
    const verdicts = concepts.slice(1).map((c) => same("v1/a", c.key));
    expect(clusterCommonIdeas(concepts, verdicts).flags).toEqual({});
    const before = { "v1/a": "v1/a", "v2/a": "v1/a" };
    expect(clusterCommonIdeas(concepts, verdicts, before).flags).toEqual({ "v1/a": "grew" });
    const fewer = { ...before, "v3/a": "v1/a", "v4/a": "v1/a" };
    expect(clusterCommonIdeas(concepts, verdicts, fewer).flags).toEqual({});
  });
});
