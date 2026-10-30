import { describe, expect, it } from "vitest";
import { untangleState } from "./schemas";
import { startUntangle, type UntangleState, type UntangleStep } from "./untangle";
import { carryHtmlBuilds, htmlBrief, newHtmlBuilds, withHtmlBuild } from "./untangle-html";

const teaching = { resolution: "r", fact: "Softmax makes every weight positive.", because: "Exponentials are positive.", steps: [{ head: "Push a score down", body: "Its weight shrinks but stays above zero." }], check: { question: "Can a weight be zero?", vocab: [] } };
const step = (extra: Partial<UntangleStep> = {}): UntangleStep => ({ stopKey: "softmax", factSlug: "a", hunch: { prompt: "a?", answer: "" }, teaching, check: null, judgement: null, ...extra });
const withSteps = (...steps: UntangleStep[]): UntangleState => ({
  ...startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] }),
  status: "lesson",
  confirmed: true,
  steps,
});

describe("the generated-HTML fallback on an Untangle's steps", () => {
  it("finds the steps a request newly marked pending", () => {
    const before = withSteps(step({ htmlPending: true }));
    const after = withSteps(step({ htmlPending: true }), step(), step({ htmlPending: true }));
    expect(newHtmlBuilds(before, after)).toEqual([2]);
    expect(newHtmlBuilds(withSteps(step()), withSteps(step()))).toEqual([]);
  });

  it("stores a build on its step and clears the pending mark, built or dropped", () => {
    const state = withSteps(step({ htmlPending: true }), step());
    const built = withHtmlBuild(state, 0, { html: "<html></html>" })!;
    expect(built.steps[0]).toMatchObject({ htmlInteractive: "<html></html>" });
    expect(built.steps[0]!.htmlPending).toBeUndefined();
    const dropped = withHtmlBuild(state, 0, { dropped: "run", detail: "a console error" })!;
    expect(dropped.steps[0]!.htmlDropped).toEqual({ reason: "run", detail: "a console error" });
    expect(dropped.steps[0]!.htmlPending).toBeUndefined();
  });

  it("stores nothing on a step that isn't waiting for a build", () => {
    expect(withHtmlBuild(withSteps(step()), 0, { html: "<html></html>" })).toBeNull();
    expect(withHtmlBuild(withSteps(step()), 3, { html: "<html></html>" })).toBeNull();
  });

  it("carries a stored build into a state written from an older read, so a step saved meanwhile doesn't lose it", () => {
    const stored = withSteps(step({ htmlInteractive: "<html></html>" }));
    const next = withSteps(step({ htmlPending: true, check: { answer: "no", thinking: "", gut: null, dontKnow: false } }), step());
    const carried = carryHtmlBuilds(stored, next);
    expect(carried.steps[0]).toMatchObject({ htmlInteractive: "<html></html>", check: { answer: "no" } });
    expect(carried.steps[0]!.htmlPending).toBeUndefined();
    expect(carried.steps[1]).toEqual(next.steps[1]);
    // Nothing to carry: the same state back.
    expect(carryHtmlBuilds(withSteps(step({ htmlPending: true })), next)).toBe(next);
  });

  it("briefs the build from the Fact and the teaching's moves, never the check's question", () => {
    const brief = htmlBrief(step());
    expect(brief).toContain("Softmax makes every weight positive.");
    expect(brief).toContain("Push a score down");
    expect(brief).not.toContain("Can a weight be zero?");
  });

  it("reads older stored states, from before the fallback", () => {
    const older = JSON.parse(JSON.stringify(withSteps(step())));
    expect(untangleState.parse(older).steps[0]!.htmlPending).toBeUndefined();
    const newer = withSteps(step({ htmlDropped: { reason: "vision", detail: "overlap" } }), step({ htmlPending: true }));
    expect(untangleState.parse(JSON.parse(JSON.stringify(newer)))).toEqual(newer);
  });
});
