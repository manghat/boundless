import { describe, expect, it } from "vitest";
import { untangleState } from "./schemas";
import { startUntangle, type UntangleState, type UntangleStep } from "./untangle";
import { carryHtmlBuilds, foldHtmlBuilds, HTML_BUILD_TIMEOUT_MS, htmlBrief, newHtmlBuild, settleStaleHtmlBuilds, stampHtmlPending, withHtmlBuild } from "./untangle-html";

const teaching = { resolution: "r", fact: "Softmax makes every weight positive.", because: "Exponentials are positive.", steps: [{ head: "Push a score down", body: "Its weight shrinks but stays above zero." }], check: { question: "Can a weight be zero?", vocab: [] } };
const step = (extra: Partial<UntangleStep> = {}): UntangleStep => ({ stopKey: "softmax", factSlug: "a", hunch: { prompt: "a?", answer: "" }, teaching, check: null, judgement: null, ...extra });
const withSteps = (...steps: UntangleStep[]): UntangleState => ({
  ...startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain attention", held: {}, known: [] }),
  status: "lesson",
  confirmed: true,
  steps,
});

describe("the generated-HTML fallback on an Untangle's steps", () => {
  it("finds the one step a request newly marked pending: at most one build per request, the latest", () => {
    const before = withSteps(step({ htmlPending: true }));
    const after = withSteps(step({ htmlPending: true }), step(), step({ htmlPending: true }));
    expect(newHtmlBuild(before, after)).toBe(2);
    expect(newHtmlBuild(withSteps(step()), withSteps(step({ htmlPending: true }), step({ htmlPending: true })))).toBe(1);
    expect(newHtmlBuild(withSteps(step()), withSteps(step()))).toBeNull();
  });

  it("stamps when a step was newly marked pending, and leaves an older stamp alone", () => {
    const now = new Date("2026-10-30T10:00:00Z");
    const before = withSteps(step({ htmlPending: true, htmlPendingSince: "2026-10-30T09:00:00.000Z" }));
    const after = withSteps(step({ htmlPending: true, htmlPendingSince: "2026-10-30T09:00:00.000Z" }), step({ htmlPending: true }));
    const stamped = stampHtmlPending(before, after, now);
    expect(stamped.steps.map((s) => s.htmlPendingSince)).toEqual(["2026-10-30T09:00:00.000Z", "2026-10-30T10:00:00.000Z"]);
    expect(stampHtmlPending(withSteps(step()), withSteps(step()), now)).toEqual(withSteps(step()));
  });

  it("reads a build pending for over five minutes as dropped for time, and a fresher one as still pending", () => {
    const now = new Date("2026-10-30T10:00:00Z");
    const state = withSteps(
      step({ htmlPending: true, htmlPendingSince: "2026-10-30T09:54:59.000Z" }),
      step({ htmlPending: true, htmlPendingSince: "2026-10-30T09:56:00.000Z" }),
      // From before the stamp: no way to know how long it has waited, so it has waited too long.
      step({ htmlPending: true }),
    );
    const read = settleStaleHtmlBuilds(state, now);
    expect(read.steps[0]).toMatchObject({ htmlDropped: { reason: "timeout" } });
    expect(read.steps[0]!.htmlPending).toBeUndefined();
    expect(read.steps[0]!.htmlPendingSince).toBeUndefined();
    expect(read.steps[1]).toMatchObject({ htmlPending: true });
    expect(read.steps[2]).toMatchObject({ htmlDropped: { reason: "timeout" } });
    expect(HTML_BUILD_TIMEOUT_MS).toBe(5 * 60 * 1000);
    // Nothing stale: the same state back.
    expect(settleStaleHtmlBuilds(withSteps(step()), now)).toEqual(withSteps(step()));
  });

  it("stores a build on its step and clears the pending mark, built or dropped", () => {
    const state = withSteps(step({ htmlPending: true, htmlPendingSince: "2026-10-30T09:00:00.000Z" }), step());
    const built = withHtmlBuild(state, 0, { html: "<html></html>" })!;
    expect(built.steps[0]).toMatchObject({ htmlInteractive: "<html></html>" });
    expect(built.steps[0]!.htmlPending).toBeUndefined();
    expect(built.steps[0]!.htmlPendingSince).toBeUndefined();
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

  it("folds a light poll's builds into the page's state: only onto steps still pending, and nothing else", () => {
    const cur = withSteps(step({ htmlPending: true, htmlPendingSince: "2026-10-30T09:59:00.000Z" }), step({ htmlPending: true }), step({ check: { answer: "mine", thinking: "", gut: null, dontKnow: false } }));
    const folded = foldHtmlBuilds(cur, [
      { step: 0, html: "<html></html>" },
      { step: 1, pending: true },
      { step: 2, dropped: "run", detail: "not this one" },
    ]);
    expect(folded.steps[0]).toMatchObject({ htmlInteractive: "<html></html>" });
    expect(folded.steps[0]!.htmlPending).toBeUndefined();
    expect(folded.steps[1]).toEqual(cur.steps[1]);
    expect(folded.steps[2]).toEqual(cur.steps[2]);
    expect(foldHtmlBuilds(cur, [{ step: 1, pending: true }])).toBe(cur);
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
