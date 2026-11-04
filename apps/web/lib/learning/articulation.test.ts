import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { structuredTutor, useTestTutor } = await import("@/lib/ai/testing");
const { articulationTutor } = await import("@/lib/ai/articulation-tutor");
const { canSayNotQuite, confirmable, confirmPayload, followUpPrompt, kindFirstChips, openTray, reduce, runArticulation, showsStartingPoint, slotOptions, startArticulation, tapsTaken } = await import("./articulation");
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
function drafting(
  reply: (n: number) => unknown = () => ({ drafts: SPREAD, oneKind: null }),
  more: { alternatives?: (n: number) => unknown; level?: (n: number) => unknown } = {},
) {
  return structuredTutor({
    "statement-drafts": reply,
    "statement-alternatives": more.alternatives ?? (() => ({ alternatives: ["explaining it to a friend", "sketching it on a whiteboard", "walking a colleague through it"] })),
    "statement-level": more.level ?? (() => ({ bloom: "apply" })),
  });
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
      confirm: { entry: "goal", purpose: "option", shownBy: "draft", levelSource: "inferred", reflection: "thats-it", notQuitePart: null, kindTension: "none", headlineEdited: false, secondsToConfirm: 21 },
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

const picked = (index = 0) => ({ type: "shown-by-picked" as const, index });
const notQuite = { type: "not-quite" as const };
const reopen = (part: "capability" | "purpose" | "shownBy") => ({ type: "reopen" as const, part });
const CAPABILITY_ALTS = ["Explain to a teammate why a React component re-renders", "Walk through what makes a React component re-render", "Point out what triggers a React re-render"];
const SHOWN_BY_ALTS = ["explaining re-renders to a friend over coffee", "sketching the render cycle on a whiteboard", "answering a teammate's question about re-renders"];
const prompt = (c: { prompt: unknown }) => JSON.stringify(c.prompt);

describe("Not quite: which part's off", () => {
  it("asks which part is off, with no model call, once the sentence is whole", async () => {
    const { calls } = drafting();
    const half = await drive(fresh(), [goal(), forWork]);
    expect(canSayNotQuite(half)).toBe(false);
    const s = await drive(half, [picked(1), notQuite]);
    expect(followUpPrompt(s)).toEqual({ type: "which-part", question: "Which part\u2019s off? Tap it in the sentence." });
    expect(calls.map((c) => c.name)).toEqual(["statement-drafts"]);
    expect(openTray(s)).toBeNull();
  });

  it("reopens Shown By in one-slot mode: the kept capability and purpose go in fixed, 2-3 alternatives come back", async () => {
    const { calls } = drafting(undefined, { alternatives: () => ({ alternatives: SHOWN_BY_ALTS }) });
    const s = await drive(fresh(), [goal(), forWork, picked(1), notQuite, reopen("shownBy")]);
    const call = calls.find((c) => c.name === "statement-alternatives")!;
    expect(prompt(call)).toContain(SPREAD[1]!.capability);
    expect(prompt(call)).toContain("For work");
    expect(openTray(s)).toBe("shownBy");
    const tray = slotOptions(s, "shownBy");
    expect(tray.options.map((o) => o.text)).toEqual(SHOWN_BY_ALTS);
    expect(tray.ownWords).toBe(true);
    expect(followUpPrompt(s)).toBeNull();
  });

  it("puts a picked Shown By alternative in without touching the kept capability or kind", async () => {
    drafting(undefined, { alternatives: () => ({ alternatives: SHOWN_BY_ALTS }) });
    let s = await drive(fresh(), [goal(), forWork, picked(1), notQuite, reopen("shownBy")]);
    s = await drive(s, [slotOptions(s, "shownBy").options[1]!.event]);
    expect(s).toMatchObject({ shownBy: SHOWN_BY_ALTS[1], shownBySource: "picked", capability: SPREAD[1]!.capability, kind: "understand" });
  });

  it("reopens the capability as rewordings that fit the kept Shown By", async () => {
    const { calls } = drafting(undefined, { alternatives: () => ({ alternatives: CAPABILITY_ALTS }) });
    let s = await drive(fresh(), [goal(), forWork, picked(1), notQuite, reopen("capability")]);
    expect(prompt(calls.find((c) => c.name === "statement-alternatives")!)).toContain(SPREAD[1]!.shownBy);
    expect(openTray(s)).toBe("capability");
    s = await drive(s, [slotOptions(s, "capability").options[2]!.event]);
    expect(s).toMatchObject({ capability: CAPABILITY_ALTS[2], shownBy: SPREAD[1]!.shownBy, kind: "understand", headline: "learn React" });
  });

  it("drops an alternative that only repeats the part being replaced", async () => {
    drafting(undefined, { alternatives: () => ({ alternatives: [SPREAD[1]!.shownBy, ...SHOWN_BY_ALTS] }) });
    const s = await drive(fresh(), [goal(), forWork, picked(1), notQuite, reopen("shownBy")]);
    expect(slotOptions(s, "shownBy").options.map((o) => o.text)).toEqual(SHOWN_BY_ALTS);
  });

  it("shows the other Shown By options with no wait when the drafts already share the kept capability", async () => {
    const { calls } = drafting();
    const s = await drive(fresh(), [goal(), { type: "purpose", purpose: { option: "to-teach" } }, picked(0), notQuite, reopen("shownBy")]);
    expect(calls.map((c) => c.name)).toEqual(["statement-drafts"]);
    expect(slotOptions(s, "shownBy").options.map((o) => o.text)).toEqual([SPREAD[1]!.shownBy, SPREAD[2]!.shownBy]);
  });

  it("reopens the purpose as its tray, never drafting one", async () => {
    const { calls } = drafting();
    let s = await drive(fresh(), [goal(), { type: "purpose-skipped" }, picked(0), notQuite, reopen("purpose")]);
    expect(openTray(s)).toBe("purpose");
    s = await drive(s, [{ type: "purpose", purpose: { words: "I'm switching teams" } }]);
    expect(calls.map((c) => c.name)).toEqual(["statement-drafts"]);
    expect(s.purpose).toEqual({ words: "I'm switching teams" });
    expect(canSayNotQuite(s)).toBe(false);
  });

  it("takes the learner's own words for a reopened capability", async () => {
    drafting(undefined, { alternatives: () => ({ alternatives: CAPABILITY_ALTS }) });
    const s = await drive(fresh(), [goal(), forWork, picked(1), notQuite, reopen("capability"), { type: "capability-own", words: "Tell a teammate why their component re-renders" }]);
    expect(s).toMatchObject({ capability: "Tell a teammate why their component re-renders", headline: "learn React" });
    expect(canSayNotQuite(s)).toBe(false);
  });

  it("ignores alternatives that arrive after the learner moved on, and offers to try again when they fail", async () => {
    drafting();
    const r1 = reduce(await drive(fresh(), [goal(), forWork, picked(1), notQuite]), reopen("shownBy"));
    expect(r1.work).toMatchObject({ type: "alternatives", input: { slot: "shownBy", capability: SPREAD[1]!.capability } });
    const own = reduce(r1.state, { type: "shown-by-own", words: "telling my team about it" });
    const late = reduce(own.state, { type: "alternatives", request: (r1.work as { request: number }).request, reply: { alternatives: SHOWN_BY_ALTS } });
    expect(late.state.shownBy).toBe("telling my team about it");
    expect(slotOptions(late.state, "shownBy").options.map((o) => o.text)).not.toContain(SHOWN_BY_ALTS[0]);

    drafting(undefined, { alternatives: (n) => { if (n === 0) throw new Error("model down"); return { alternatives: SHOWN_BY_ALTS }; } });
    let s = await drive(fresh(), [goal(), forWork, picked(1), notQuite, reopen("shownBy")]);
    expect(slotOptions(s, "shownBy").failed).toBe(true);
    s = await drive(s, [{ type: "retry-alternatives" }]);
    expect(slotOptions(s, "shownBy").options.map((o) => o.text)).toEqual(SHOWN_BY_ALTS);
  });
});

describe("Not quite: one round, then free editing", () => {
  async function afterRound() {
    const tutorCalls = drafting(undefined, { alternatives: () => ({ alternatives: SHOWN_BY_ALTS }) });
    let s = await drive(fresh(), [goal(), forWork, picked(1), notQuite, reopen("shownBy")]);
    s = await drive(s, [slotOptions(s, "shownBy").options[0]!.event]);
    return { s, calls: tutorCalls.calls };
  }

  it("never asks Not quite a second time", async () => {
    const { s } = await afterRound();
    expect(canSayNotQuite(s)).toBe(false);
    const again = await drive(s, [notQuite]);
    expect(followUpPrompt(again)).toBeNull();
    expect(again).toEqual(s);
  });

  it("lets the learner edit any part freely, with no more questions or model alternatives", async () => {
    const { s, calls } = await afterRound();
    const before = calls.length;
    let next = await drive(s, [reopen("capability")]);
    expect(calls.length).toBe(before);
    expect(next).toEqual(s);
    next = await drive(s, [{ type: "capability-own", words: "Explain re-renders to my team" }, { type: "purpose", purpose: { option: "a-project" } }, picked(2)]);
    expect(next).toMatchObject({ purpose: { option: "a-project" }, shownBy: SPREAD[2]!.shownBy, capability: SPREAD[2]!.capability });
    expect(calls.filter((c) => c.name === "statement-alternatives")).toHaveLength(1);
    expect(followUpPrompt(next)).toBeNull();
  });

  it("keeps the round's alternatives in the tray for free editing", async () => {
    const { s } = await afterRound();
    expect(slotOptions(s, "shownBy").options.map((o) => o.text)).toEqual(expect.arrayContaining([...SHOWN_BY_ALTS, SPREAD[0]!.shownBy]));
  });

  it("records Not quite and the part on the confirm", async () => {
    const { s } = await afterRound();
    const done = await drive(s, [{ type: "thats-it", at: 9_000 }]);
    expect(confirmPayload(done).confirm).toMatchObject({ reflection: "not-quite", notQuitePart: "shownBy", kindTension: "none" });
  });

  it("records That's it with no part when the learner never said Not quite", async () => {
    drafting();
    const s = await drive(fresh(), [goal(), forWork, picked(0), { type: "thats-it", at: 2_000 }]);
    expect(confirmPayload(s).confirm).toMatchObject({ reflection: "thats-it", notQuitePart: null, kindTension: "none" });
  });
});

describe("Own-words Shown By: level re-inference", () => {
  it("re-infers the level once, and the kind just changes, with no prompt", async () => {
    const { calls } = drafting(undefined, { level: () => ({ bloom: "apply" }) });
    const s = await drive(fresh(), [goal(), forWork, picked(1), { type: "shown-by-own", words: "fixing the re-render bug in our checkout page" }]);
    const level = calls.filter((c) => c.name === "statement-level");
    expect(level).toHaveLength(1);
    expect(prompt(level[0]!)).toContain("fixing the re-render bug in our checkout page");
    expect(s).toMatchObject({ kind: "apply", kindSource: "inferred", capability: SPREAD[1]!.capability });
    expect(followUpPrompt(s)).toBeNull();
    expect(confirmable(s)).toBe(true);
  });

  it("holds That's it while the level is being re-read", async () => {
    drafting();
    const s = await drive(fresh(), [goal(), forWork, picked(1)]);
    const r = reduce(s, { type: "shown-by-own", words: "fixing the re-render bug in our checkout page" });
    expect(r.work).toMatchObject({ type: "reinfer", input: { capability: SPREAD[1]!.capability, shownBy: "fixing the re-render bug in our checkout page" } });
    expect(confirmable(r.state)).toBe(false);
  });

  it("keeps the kind it had when re-inference fails", async () => {
    drafting(undefined, { level: () => { throw new Error("model down"); } });
    const s = await drive(fresh(), [goal(), forWork, picked(1), { type: "shown-by-own", words: "fixing the re-render bug in our checkout page" }]);
    expect(s.kind).toBe("understand");
    expect(confirmable(s)).toBe(true);
  });

  it("never re-infers for a picked Shown By", async () => {
    const { calls } = drafting();
    await drive(fresh(), [goal(), forWork, picked(1), picked(2)]);
    expect(calls.filter((c) => c.name === "statement-level")).toHaveLength(0);
  });

  it("records the re-inference and alternatives calls' usage", async () => {
    recorded.length = 0;
    drafting(undefined, { alternatives: () => ({ alternatives: SHOWN_BY_ALTS }) });
    await drive(fresh(), [goal(), forWork, picked(1), notQuite, reopen("shownBy"), { type: "shown-by-own", words: "telling my team about it" }]);
    expect(recorded.map((r) => r.name)).toEqual(["statement-drafts", "statement-alternatives", "statement-level"]);
  });
});

describe("Kind tension", () => {
  const kindFirst = () => startArticulation({ at: 1_000, startingPoint: "new", chosenKind: "create" });
  const ownExplain = { type: "shown-by-own" as const, words: "explain it to a friend" };
  const explains = () => drafting(() => ({ drafts: SPREAD, oneKind: "create" }), { level: () => ({ bloom: "understand" }), alternatives: () => ({ alternatives: ["shipping a small app my team uses", "building a dashboard from live data"] }) });

  it("names the tension in place of Close? when the learner's words disagree with the kind they chose", async () => {
    explains();
    const s = await drive(kindFirst(), [goal(), forWork, ownExplain]);
    expect(followUpPrompt(s)).toEqual({
      type: "tension",
      question: "You picked Build with it, but \u2018explain it to a friend\u2019 sounds more like Explain it. Which is closer?",
      keep: "Build with it, redraft how I\u2019d show it",
      switchTo: "Explain it",
    });
    expect(s.kind).toBe("create");
    expect(s.kindSource).toBe("chosen");
    expect(confirmable(s)).toBe(false);
    expect(canSayNotQuite(s)).toBe(false);
  });

  it("is never shown alongside Which part's off", async () => {
    explains();
    const tension = await drive(kindFirst(), [goal(), forWork, ownExplain]);
    expect((await drive(tension, [notQuite])).followUp).toBe("tension");
    const asked = await drive(kindFirst(), [goal(), forWork, picked(0), notQuite, reopen("shownBy"), ownExplain]);
    expect(followUpPrompt(asked)).toBeNull();
    expect(asked.kind).toBe("create");
  });

  it("switches the kind on the learner's word, as chosen, using up the follow-up", async () => {
    explains();
    const s = await drive(kindFirst(), [goal(), forWork, ownExplain, { type: "tension-switch" }]);
    expect(s).toMatchObject({ kind: "understand", kindSource: "chosen", shownBy: "explain it to a friend" });
    expect(followUpPrompt(s)).toBeNull();
    expect(canSayNotQuite(s)).toBe(false);
    expect(confirmPayload(await drive(s, [{ type: "thats-it", at: 5_000 }])).confirm).toMatchObject({ reflection: "thats-it", notQuitePart: null, kindTension: "switched", levelSource: "chosen" });
  });

  it("keeps the kind and redrafts Shown By within it", async () => {
    const { calls } = explains();
    let s = await drive(kindFirst(), [goal(), forWork, ownExplain, { type: "tension-keep" }]);
    const call = calls.find((c) => c.name === "statement-alternatives")!;
    expect(prompt(call)).toContain("Build with it");
    expect(s.shownBy).toBeNull();
    expect(openTray(s)).toBe("shownBy");
    s = await drive(s, [slotOptions(s, "shownBy").options[0]!.event]);
    expect(s).toMatchObject({ kind: "create", kindSource: "chosen", shownBy: "shipping a small app my team uses" });
    expect(canSayNotQuite(s)).toBe(false);
    expect(confirmPayload(await drive(s, [{ type: "thats-it", at: 5_000 }])).confirm).toMatchObject({ kindTension: "kept" });
  });

  it("never shows a tension when no kind was chosen", async () => {
    explains();
    const s = await drive(fresh(), [goal(), forWork, picked(0), ownExplain]);
    expect(followUpPrompt(s)).toBeNull();
    expect(s.kind).toBe("understand");
  });

  it("records a tension shown but left unanswered by a rewrite", async () => {
    explains();
    const s = await drive(kindFirst(), [goal(), forWork, ownExplain, goal("build with React"), picked(0), { type: "thats-it", at: 9_000 }]);
    expect(confirmPayload(s).confirm.kindTension).toBe("shown");
  });
});

describe("Kind-first articulation", () => {
  const chose = (kind: "create" | "understand" | "remember" = "create", words = "learn React") => ({ type: "kind-chosen" as const, kind, words });
  const broad = [
    { option: "for-work" as const },
    { option: "curiosity" as const },
    { option: "a-project" as const },
    { option: "to-teach" as const },
    { words: "my exam is in May" },
  ];

  it("keeps the kind chips off until the blank has text", () => {
    expect(kindFirstChips("", null).every((c) => c.disabled)).toBe(true);
    expect(kindFirstChips("  le ", null).every((c) => c.disabled)).toBe(true);
    const on = kindFirstChips("learn React", null);
    expect(on.map((c) => c.label)).toEqual(["Recall it", "Explain it", "Use it", "Take it apart", "Weigh it up", "Build with it"]);
    expect(on.every((c) => !c.disabled && !c.on)).toBe(true);
  });

  it("ignores a kind picked with too few words", async () => {
    drafting();
    const s = await drive(fresh(), [chose("create", "re")]);
    expect(s).toMatchObject({ headline: "", chosenKind: null, entry: "goal" });
  });

  it("opens the sentence with the purpose tray and the kind chosen, before any model call", async () => {
    const { calls } = drafting();
    const s = await drive(fresh(), [chose()]);
    expect(calls).toHaveLength(0);
    expect(openTray(s)).toBe("purpose");
    expect(s).toMatchObject({ entry: "kind-first", headline: "learn React", chosenKind: "create", kind: "create", kindSource: "chosen" });
    expect(kindFirstChips("learn React", s).filter((c) => c.on).map((c) => c.kind)).toEqual(["create"]);
  });

  it.each(broad)("drafts within the chosen kind, sharing one capability, for purpose %o", async (purpose) => {
    // The model spreads across kinds anyway; the kind the learner chose holds.
    const { calls } = drafting(() => ({ drafts: SPREAD, oneKind: null }));
    const s = await drive(fresh(), [chose(), { type: "purpose", purpose }]);
    expect(JSON.stringify(calls[0]!.prompt)).toContain("Build with it");
    expect(new Set(s.drafts!.map((d) => d.bloom))).toEqual(new Set(["create"]));
    expect(new Set(s.drafts!.map((d) => d.capability))).toEqual(new Set([SPREAD[0]!.capability]));
    const one = await drive(s, [picked(1)]);
    expect(one).toMatchObject({ kind: "create", kindSource: "chosen", capability: SPREAD[0]!.capability });
  });

  it("drafts within the kind when no reason is given", async () => {
    drafting(() => ({ drafts: SPREAD, oneKind: null }));
    const s = await drive(fresh(), [chose("understand"), { type: "purpose-skipped" }]);
    expect(new Set(s.drafts!.map((d) => d.bloom))).toEqual(new Set(["understand"]));
    expect(new Set(s.drafts!.map((d) => d.capability)).size).toBe(1);
  });

  it("takes the kind from the words already entered, redrafting within it", async () => {
    const { calls } = drafting();
    let s = await drive(fresh(), [goal(), forWork, picked(1)]);
    expect(s.entry).toBe("goal");
    s = await drive(s, [chose("remember")]);
    expect(calls.map((c) => c.name)).toEqual(["statement-drafts", "statement-drafts"]);
    expect(JSON.stringify(calls[1]!.prompt)).toContain("Recall it");
    expect(s).toMatchObject({ entry: "kind-first", kind: "remember", kindSource: "chosen", shownBy: null, picked: null, headlineEdited: false });
    expect(new Set(s.drafts!.map((d) => d.bloom))).toEqual(new Set(["remember"]));
  });

  it("turns the chosen kind off when its chip is tapped again, back to the plain goal path", async () => {
    const { calls } = drafting(() => ({ drafts: SPREAD, oneKind: null }));
    let s = await drive(fresh(), [chose(), forWork, picked(1)]);
    s = await drive(s, [chose()]);
    expect(calls.map((c) => c.name)).toEqual(["statement-drafts", "statement-drafts"]);
    expect(JSON.stringify(calls[1]!.prompt)).not.toContain('Set oneKind to "create"');
    expect(s).toMatchObject({ entry: "goal", chosenKind: null, kind: null, kindSource: null, shownBy: null, picked: null });
    expect(kindFirstChips("learn React", s).some((c) => c.on)).toBe(false);
    expect(new Set(s.drafts!.map((d) => d.bloom)).size).toBe(3);
    s = await drive(s, [picked(1), { type: "thats-it", at: 4_000 }]);
    expect(confirmPayload(s).statement).toMatchObject({ kind: "understand", kindSource: "inferred", entry: "goal" });
    expect(confirmPayload(s).confirm).toMatchObject({ entry: "goal", levelSource: "inferred" });
  });

  it("is a way in, not a tap: the tap limit is unchanged", async () => {
    drafting();
    let s = await drive(fresh(), [chose(), forWork]);
    expect(s.tapsBeforeDraft).toBe(1);
    s = await drive(s, [picked(0), { type: "starting-point", familiarity: "used-it" }, chose("understand"), forWork, picked(0)]);
    expect(tapsTaken(s)).toBe(3);
    expect(s.tapsBeforeDraft).toBeLessThanOrEqual(2);
  });

  it("confirms with the level chosen and the entry kind-first", async () => {
    drafting(() => ({ drafts: SPREAD, oneKind: null }));
    const s = await drive(fresh(), [chose(), forWork, picked(2), { type: "thats-it", at: 13_000 }]);
    const body = confirmPayload(s);
    expect(body.statement).toEqual({ capability: SPREAD[0]!.capability, shownBy: SPREAD[2]!.shownBy, kind: "create", kindSource: "chosen", entry: "kind-first" });
    expect(body.confirm).toMatchObject({ entry: "kind-first", levelSource: "chosen", kindTension: "none", headlineEdited: false, secondsToConfirm: 12 });
  });

  it("makes the kind-tension flow reachable from a kind chip", async () => {
    drafting(() => ({ drafts: SPREAD, oneKind: "create" }), { level: () => ({ bloom: "understand" }) });
    const s = await drive(fresh(), [chose(), forWork, { type: "shown-by-own", words: "explain it to a friend" }]);
    expect(followUpPrompt(s)).toMatchObject({ type: "tension", switchTo: "Explain it" });
    // Another kind chip moves past the guess and redrafts within the new kind.
    const next = await drive(s, [chose("understand")]);
    expect(followUpPrompt(next)).toBeNull();
    expect(next).toMatchObject({ chosenKind: "understand", kind: "understand", tensionAnswer: "shown" });
  });

  it("turns the chips off once confirmed", async () => {
    drafting();
    const s = await drive(fresh(), [chose(), forWork, picked(0), { type: "thats-it", at: 2_000 }]);
    expect(kindFirstChips("learn React", s).every((c) => c.disabled)).toBe(true);
  });
});
