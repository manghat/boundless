import { describe, expect, it } from "vitest";
import type { ConceptSource } from "./learner-map";
import { sharedFixOf, sharedFixSuggestions, tallyVerdicts, videoPairOf, withSharedFixes } from "./shared-fixes";

const video = (externalId: string, conceptSlug: string): ConceptSource => ({ kind: "video-understanding", resourceId: "res_x", externalId, conceptSlug });

describe("videoPairOf: a pair of the video's shared ids", () => {
  it("names the video and both slugs, in one order whichever way round", () => {
    expect(videoPairOf(video("vid1", "sigmoid"), video("vid1", "logistic"))).toEqual({ externalId: "vid1", aSlug: "logistic", bSlug: "sigmoid" });
    expect(videoPairOf(video("vid1", "logistic"), video("vid1", "sigmoid"))).toEqual({ externalId: "vid1", aSlug: "logistic", bSlug: "sigmoid" });
  });

  it("is null across videos, for ideas that didn't come from a video, and for one id twice", () => {
    expect(videoPairOf(video("vid1", "a"), video("vid2", "b"))).toBeNull();
    expect(videoPairOf(video("vid1", "a"), { kind: "migration", outcomeId: "o", nodeId: "b" })).toBeNull();
    expect(videoPairOf(video("vid1", "a"), video("vid1", "a"))).toBeNull();
  });
});

describe("tallyVerdicts: each learner counts once, by their latest word", () => {
  it("counts only each voter's latest verdict, and an undo (unsure) counts for neither side", () => {
    expect(
      tallyVerdicts([
        { voter: "1", verdict: "same", at: "2026-10-01T00:00:00Z" },
        { voter: "1", verdict: "different", at: "2026-10-02T00:00:00Z" },
        { voter: "2", verdict: "same", at: "2026-10-01T00:00:00Z" },
        { voter: "3", verdict: "same", at: "2026-10-01T00:00:00Z" },
        { voter: "3", verdict: "unsure", at: "2026-10-03T00:00:00Z" },
      ]),
    ).toEqual({ same: 1, different: 1 });
  });
});

describe("sharedFixOf: about 5+ learners agreeing at about 80%", () => {
  it("is the side agreed on once five or more learners agree at 80% or more", () => {
    expect(sharedFixOf({ same: 5, different: 0 })).toBe("same");
    expect(sharedFixOf({ same: 8, different: 2 })).toBe("same");
    expect(sharedFixOf({ same: 1, different: 5 })).toBe("different");
  });

  it("is null with fewer than five learners, or short of 80%", () => {
    expect(sharedFixOf({ same: 4, different: 0 })).toBeNull();
    expect(sharedFixOf({ same: 7, different: 3 })).toBeNull();
    expect(sharedFixOf({ same: 0, different: 0 })).toBeNull();
  });
});

describe("sharedFixSuggestions: what a later learner is offered to confirm", () => {
  const concepts = [
    { id: "con_s", source: video("vid1", "sigmoid") },
    { id: "con_l", source: video("vid1", "logistic") },
    { id: "con_r", source: video("vid1", "relu") },
  ];
  const fixes = [
    { externalId: "vid1", aSlug: "logistic", bSlug: "sigmoid", fix: "same" as const },
    { externalId: "vid1", aSlug: "relu", bSlug: "sigmoid", fix: "different" as const },
    { externalId: "vid9", aSlug: "a", bSlug: "b", fix: "same" as const },
  ];

  it("suggests each fix on a pair of the learner's own ideas from that video", () => {
    expect(sharedFixSuggestions({ concepts, judgements: [], fixes })).toEqual([
      { aId: "con_l", bId: "con_s", others: "same" },
      { aId: "con_r", bId: "con_s", others: "different" },
    ]);
  });

  it("stays quiet on a pair the learner has settled themselves, but not on one they undid", () => {
    const judgements = [
      { aId: "con_s", bId: "con_l", verdict: "different" as const, by: "learner" as const, at: "2026-10-01T00:00:00Z" },
      { aId: "con_r", bId: "con_s", verdict: "same" as const, by: "learner" as const, at: "2026-10-01T00:00:00Z" },
      { aId: "con_r", bId: "con_s", verdict: "unsure" as const, by: "learner" as const, at: "2026-10-02T00:00:00Z" },
    ];
    expect(sharedFixSuggestions({ concepts, judgements, fixes })).toEqual([{ aId: "con_r", bId: "con_s", others: "different" }]);
  });
});

describe("withSharedFixes: suggestions appear only as confirmable Stacks, never as a change", () => {
  it("adds a same-idea suggestion as a Stack, leaving the aliases alone", () => {
    const out = withSharedFixes({ aliases: [], stacks: [] }, [{ aId: "con_l", bId: "con_s", others: "same" }]);
    expect(out).toEqual({ aliases: [], stacks: [{ aId: "con_l", bId: "con_s", others: "same" }] });
  });

  it("marks an existing Stack with what others found, without adding a second", () => {
    const out = withSharedFixes({ aliases: [], stacks: [{ aId: "con_s", bId: "con_l" }] }, [{ aId: "con_l", bId: "con_s", others: "different" }]);
    expect(out.stacks).toEqual([{ aId: "con_s", bId: "con_l", others: "different" }]);
  });

  it("marks a merge others found different, to undo or keep; it stays merged", () => {
    const out = withSharedFixes({ aliases: [{ aliasId: "con_l", canonicalId: "con_s", by: "model" }], stacks: [] }, [{ aId: "con_l", bId: "con_s", others: "different" }]);
    expect(out).toEqual({ aliases: [{ aliasId: "con_l", canonicalId: "con_s", by: "model", others: "different" }], stacks: [] });
  });

  it("offers nothing for 'different' on a pair already apart, or 'same' on a pair already merged", () => {
    const apart = withSharedFixes({ aliases: [], stacks: [] }, [{ aId: "con_r", bId: "con_s", others: "different" }]);
    expect(apart).toEqual({ aliases: [], stacks: [] });
    const merged = withSharedFixes({ aliases: [{ aliasId: "con_l", canonicalId: "con_s" }], stacks: [] }, [{ aId: "con_l", bId: "con_s", others: "same" }]);
    expect(merged).toEqual({ aliases: [{ aliasId: "con_l", canonicalId: "con_s" }], stacks: [] });
  });
});
