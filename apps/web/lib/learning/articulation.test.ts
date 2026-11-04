import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { structuredTutor, useTestTutor } = await import("@/lib/ai/testing");
const { articulationTutor } = await import("@/lib/ai/articulation-tutor");
const { confirmable, confirmPayload, openTray, reduce, runArticulation, showsStartingPoint, startArticulation, tapsTaken } = await import("./articulation");
type ArticulationState = import("./articulation").ArticulationState;
type ArticulationEvent = import("./articulation").ArticulationEvent;
type AiCallRecord = import("./cost").AiCallRecord;

afterEach(() => useTestTutor(null));

const SPREAD = [
  { shownBy: "building a small app that fetches live data, no tutorial", capability: "Build a small React app that fetches live data", bloom: "create" },
  { shownBy: "explaining to a teammate when a component re-renders", capability: "Explain when and why a React component re-renders", bloom: "understand" },
  { shownBy: "fixing a bug in someone else's component", capability: "Debug state and effects in an existing React component", bloom: "apply" },
];

/** The draft call, mocked: every answer is `reply(n)` for the nth call. */
function drafting(reply: (n: number) => unknown = () => ({ drafts: SPREAD, oneKind: null })) {
  return structuredTutor({ "statement-drafts": reply });
}

const recorded: AiCallRecord[] = [];
const tutor = () => articulationTutor({ record: (c) => void recorded.push(c) });

async function drive(state: ArticulationState, events: ArticulationEvent[]) {
  for (const e of events) state = await runArticulation(state, e, { tutor: tutor() });
  return state;
}

const goal = (words = "learn React") => ({ type: "goal-typed" as const, words });
const forWork = { type: "purpose" as const, purpose: { option: "for-work" as const } };
const fresh = () => startArticulation({ at: 1_000, startingPoint: "new" });

describe("Goal-first articulation: the tap order", () => {
  it("opens with the purpose tray and nothing pre-selected, before any model call", async () => {
    const { calls } = drafting();
    const s = await drive(fresh(), [goal()]);
    expect(calls).toHaveLength(0);
    expect(openTray(s)).toBe("purpose");
    expect(s).toMatchObject({ headline: "learn React", purpose: null, shownBy: null, kind: null, drafts: null });
    expect(confirmable(s)).toBe(false);
  });

  it("drafts right after the purpose tap, with the learner's words and purpose", async () => {
    const { calls } = drafting();
    const s = await drive(fresh(), [goal(), forWork]);
    expect(calls.map((c) => c.name)).toEqual(["statement-drafts"]);
    expect(JSON.stringify(calls[0]!.prompt)).toContain("learn React");
    expect(JSON.stringify(calls[0]!.prompt)).toContain("For work");
    expect(s.drafts).toHaveLength(3);
    expect(openTray(s)).toBe("shownBy");
  });

  it("drafts after a skipped purpose too, never inventing one", async () => {
    const { calls } = drafting();
    const s = await drive(fresh(), [goal(), { type: "purpose-skipped" }]);
    expect(calls).toHaveLength(1);
    expect(JSON.stringify(calls[0]!.prompt)).not.toContain("For work");
    expect(s.purpose).toBeNull();
    expect(s.purposeAnswer).toBe("skipped");
  });

  it("keeps the Shown By tray empty of a choice once the drafts arrive", async () => {
    drafting();
    const s = await drive(fresh(), [goal(), forWork]);
    expect(s.shownBy).toBeNull();
    expect(s.capability).toBe("learn React");
    expect(s.kind).toBeNull();
    expect(showsStartingPoint(s)).toBe(false);
  });

  it("brings the picked draft's capability and level into the sentence, the headline staying the learner's words", async () => {
    drafting();
    const s = await drive(fresh(), [goal(), forWork, { type: "shown-by-picked", index: 1 }]);
    expect(s).toMatchObject({
      headline: "learn React",
      capability: SPREAD[1]!.capability,
      shownBy: SPREAD[1]!.shownBy,
      kind: "understand",
      kindSource: "inferred",
    });
    expect(showsStartingPoint(s)).toBe(true);
    expect(openTray(s)).toBeNull();
  });

  it("needs at most 2 taps before the draft and 3 in all", async () => {
    drafting();
    const beforeDraft = await drive(fresh(), [goal(), forWork]);
    expect(beforeDraft.tapsBeforeDraft).toBeLessThanOrEqual(2);
    const done = await drive(beforeDraft, [{ type: "shown-by-picked", index: 0 }, { type: "starting-point", familiarity: "heard-of-it" }]);
    expect(tapsTaken(done)).toBe(3);
    expect(confirmable(done)).toBe(true);
  });

  it("is confirmable after two taps: the starting point is pre-filled, not asked", async () => {
    drafting();
    const s = await drive(fresh(), [goal(), forWork, { type: "shown-by-picked", index: 0 }]);
    expect(tapsTaken(s)).toBe(2);
    expect(s.startingPoint).toBe("new");
    expect(confirmable(s)).toBe(true);
  });
});

describe("Goal-first articulation: drafts and kinds", () => {
  it("spreads across kinds for a broad purpose", async () => {
    drafting(() => ({ drafts: [...SPREAD, { ...SPREAD[0]!, shownBy: "shipping a weather widget" }], oneKind: null }));
    const s = await drive(fresh(), [goal(), forWork]);
    expect(new Set(s.drafts!.map((d) => d.bloom)).size).toBe(s.drafts!.length);
    expect(s.drafts!.length).toBeGreaterThanOrEqual(2);
    expect(s.drafts!.length).toBeLessThanOrEqual(3);
  });

  it("stays within one kind, sharing one capability, for a purpose that points to one kind", async () => {
    drafting();
    const s = await drive(fresh(), [goal(), { type: "purpose", purpose: { option: "to-teach" } }]);
    expect(new Set(s.drafts!.map((d) => d.bloom))).toEqual(new Set(["understand"]));
    expect(new Set(s.drafts!.map((d) => d.capability)).size).toBe(1);
  });

  it("stays within one kind when the model reads an own-words purpose as pointing to one", async () => {
    drafting(() => ({ drafts: SPREAD, oneKind: "create" }));
    const s = await drive(fresh(), [goal(), { type: "purpose", purpose: { words: "I'm building a portfolio site" } }]);
    expect(new Set(s.drafts!.map((d) => d.bloom))).toEqual(new Set(["create"]));
  });

  it("starts each capability with a capital, ready to stand as \"Here's what I'll plan for\"", async () => {
    drafting(() => ({ drafts: SPREAD.map((d) => ({ ...d, capability: d.capability.toLowerCase() })), oneKind: null }));
    const s = await drive(fresh(), [goal(), forWork]);
    expect(s.drafts!.map((d) => d.capability[0])).toEqual(["B", "E", "D"]);
  });

  it("keeps a too-similar set rather than leave one option", async () => {
    const same = SPREAD.map((d) => ({ ...d, bloom: "apply" }));
    drafting(() => ({ drafts: same, oneKind: null }));
    const s = await drive(fresh(), [goal(), forWork]);
    expect(s.drafts).toHaveLength(3);
  });

  it("takes an own-words Shown By, keeping a capability and kind to plan for", async () => {
    drafting();
    const s = await drive(fresh(), [goal(), { type: "purpose-skipped" }, { type: "shown-by-own", words: "walking my team through our app's renders" }]);
    expect(s).toMatchObject({ shownBy: "walking my team through our app's renders", shownBySource: "own-words" });
    expect(s.capability).toBeTruthy();
    expect(s.kind).toBeTruthy();
    expect(confirmable(s)).toBe(true);
  });

  it("redrafts when the learner rewrites their words, keeping the purpose", async () => {
    const { calls } = drafting();
    const s = await drive(fresh(), [goal(), forWork, { type: "shown-by-picked", index: 0 }, goal("build things with React")]);
    expect(calls).toHaveLength(2);
    expect(JSON.stringify(calls[1]!.prompt)).toContain("build things with React");
    expect(s).toMatchObject({ headline: "build things with React", shownBy: null, purpose: { option: "for-work" } });
    expect(s.headlineEdited).toBe(true);
  });

  it("ignores a draft that arrives for words the learner has since rewritten", () => {
    const first = reduce(reduce(fresh(), goal()).state, forWork);
    expect(first.work).toMatchObject({ type: "draft", request: 1 });
    const second = reduce(first.state, goal("build things with React"));
    expect(second.work).toMatchObject({ type: "draft", request: 2, input: { words: "build things with React" } });
    const late = reduce(second.state, { type: "drafted", request: 1, reply: { drafts: SPREAD as never, oneKind: null } });
    expect(late.state.drafts).toBeNull();
    expect(late.state.drafting).toBe(true);
  });

  it("records the draft call's usage", async () => {
    recorded.length = 0;
    drafting();
    await drive(fresh(), [goal(), forWork]);
    expect(recorded).toHaveLength(1);
    expect(recorded[0]).toMatchObject({ name: "statement-drafts" });
  });

  it("lets the learner try again when the draft fails", async () => {
    const { calls } = drafting((n) => {
      if (n === 0) throw new Error("model down");
      return { drafts: SPREAD, oneKind: null };
    });
    let s = await drive(fresh(), [goal(), forWork]);
    expect(s.draftFailed).toBe(true);
    s = await drive(s, [{ type: "retry-draft" }]);
    expect(calls).toHaveLength(2);
    expect(s.drafts).toHaveLength(3);
  });
});

describe("Goal-first articulation: the confirm", () => {
  it("won't confirm until the gate opens", async () => {
    drafting();
    const s = await drive(fresh(), [goal(), forWork, { type: "thats-it", at: 5_000 }]);
    expect(s.status).toBe("open");
  });

  it("confirms with flags only, and the parts for opening the outcome", async () => {
    drafting();
    const s = await drive(fresh(), [goal(), forWork, { type: "shown-by-picked", index: 2 }, { type: "thats-it", at: 22_400 }]);
    expect(s.status).toBe("confirmed");
    const body = confirmPayload(s);
    expect(body).toEqual({
      resourceId: null,
      label: "learn React",
      origin: null,
      calibration: { familiarity: "new" },
      statement: { capability: SPREAD[2]!.capability, shownBy: SPREAD[2]!.shownBy, kind: "apply", kindSource: "inferred", entry: "goal" },
      purpose: { option: "for-work" },
      confirm: { entry: "goal", purpose: "option", shownBy: "draft", levelSource: "inferred", reflection: "thats-it", headlineEdited: false, secondsToConfirm: 21 },
    });
    expect(JSON.stringify(body.confirm)).not.toMatch(/React|work/);
  });

  it("records an own-words purpose as a flag, never as words", async () => {
    drafting();
    const s = await drive(fresh(), [goal(), { type: "purpose", purpose: { words: "I'm switching teams" } }, { type: "shown-by-picked", index: 0 }, { type: "thats-it", at: 3_000 }]);
    expect(confirmPayload(s).confirm.purpose).toBe("own-words");
    expect(JSON.stringify(confirmPayload(s).confirm)).not.toContain("switching");
  });

  it("holds still once confirmed, until the learner chooses to change something", async () => {
    drafting();
    let s = await drive(fresh(), [goal(), forWork, { type: "shown-by-picked", index: 0 }, { type: "thats-it", at: 2_000 }]);
    s = await drive(s, [{ type: "shown-by-picked", index: 1 }]);
    expect(s.shownBy).toBe(SPREAD[0]!.shownBy);
    s = await drive(s, [{ type: "change" }, { type: "shown-by-picked", index: 1 }]);
    expect(s).toMatchObject({ status: "open", shownBy: SPREAD[1]!.shownBy, confirmedAt: null });
  });

  it("never counts a pre-filled starting point as the learner's touch", async () => {
    drafting();
    const s = await drive(fresh(), [goal(), { type: "purpose-skipped" }, { type: "starting-point", familiarity: "used-it" }]);
    expect(confirmable(s)).toBe(false);
  });
});
