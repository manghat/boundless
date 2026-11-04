import { describe, expect, it } from "vitest";
import type { ArticulationWork } from "@/lib/learning/articulation";
import { workEvent } from "./articulation-routes";

const input = { words: "learn React", capability: "Explain re-renders", shownBy: "telling my team", purpose: null };

describe("The Learner Home reflection's route replies", () => {
  it("answers each kind of work with its event", () => {
    expect(workEvent({ type: "draft", request: 1, input: { words: "learn React", purpose: null, kind: null } }, { drafts: [], oneKind: null })).toMatchObject({ type: "drafted", request: 1 });
    expect(workEvent({ type: "alternatives", request: 2, input: { ...input, slot: "shownBy", kind: null, current: null } }, { alternatives: ["a b c"] })).toMatchObject({ type: "alternatives", request: 2 });
    expect(workEvent({ type: "reinfer", request: 3, input }, { bloom: "apply" })).toEqual({ type: "reinferred", request: 3, reply: { bloom: "apply" } });
  });

  it("answers a failed or unreadable reply as the work's failure", () => {
    const work: ArticulationWork = { type: "reinfer", request: 4, input };
    expect(workEvent(work, null)).toEqual({ type: "reinfer-failed", request: 4 });
    expect(workEvent(work, { error: "nope" })).toEqual({ type: "reinfer-failed", request: 4 });
    expect(workEvent({ type: "alternatives", request: 5, input: { ...input, slot: "capability", kind: null, current: null } }, null)).toEqual({ type: "alternatives-failed", request: 5 });
  });
});
