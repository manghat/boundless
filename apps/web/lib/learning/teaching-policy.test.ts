import { describe, expect, it } from "vitest";
import { factModels, type FactEvent } from "./learner-model";
import { ANGLE_ORDER, DETOUR_AFTER_CHECKS, GOAL_EXPLAINS, MAX_DETOUR_DEPTH, nextMove, type PolicyInput } from "./teaching-policy";
import type { TeachingAngle } from "./schemas";

const ROUTE = [
  { stopKey: "derivative", factSlug: "difference-quotient" },
  { stopKey: "exp-rate", factSlug: "proportional-slope" },
  { stopKey: "base-e", factSlug: "e-slope-one" },
];

const taught = (fact: string, angle: TeachingAngle | null = null): FactEvent => ({ kind: "taught", fact, angle });
const checked = (fact: string, verdict: "it" | "partly" | "notquite" | "edge"): FactEvent => ({ kind: "checked", fact, verdict, misconception: null });

/** A detour from the first Fact, already over: it never steps down from that Fact again. */
const steppedDown = { stopKey: "derivative", factSlug: "difference-quotient", foundation: [], resumed: true };

function input(events: FactEvent[], last: Partial<NonNullable<PolicyInput["last"]>> | null, taughtSlugs?: string[]): PolicyInput {
  return {
    route: ROUTE,
    models: factModels(events),
    taught: new Set(taughtSlugs ?? events.filter((e) => e.kind === "taught").map((e) => e.fact)),
    last: last && { stopKey: "derivative", factSlug: "difference-quotient", asked: null, movedOn: false, ...last },
  };
}

describe("the teaching policy's next move", () => {
  it("teaches the first Fact of the Route, in the tutor's own way, before anything is taught", () => {
    expect(nextMove(input([], null))).toEqual({ kind: "teach", stopKey: "derivative", factSlug: "difference-quotient", angle: null, again: false });
  });

  it.each<[string, FactEvent[], Partial<NonNullable<PolicyInput["last"]>>, unknown]>([
    ["a Fact that landed moves on to the next Fact", [taught("difference-quotient"), checked("difference-quotient", "it")], {}, { kind: "teach", factSlug: "proportional-slope", angle: null, again: false }],
    ["Partly re-teaches the same Fact from the first angle", [taught("difference-quotient"), checked("difference-quotient", "partly")], {}, { kind: "teach", factSlug: "difference-quotient", angle: "worked-example", again: true }],
    ["Not quite re-teaches the same Fact", [taught("difference-quotient"), checked("difference-quotient", "notquite")], {}, { kind: "teach", factSlug: "difference-quotient", again: true }],
    ["I don't know re-teaches the same Fact", [taught("difference-quotient"), checked("difference-quotient", "edge")], {}, { kind: "teach", factSlug: "difference-quotient", again: true }],
    [
      "a re-teach never repeats an angle",
      [taught("difference-quotient"), checked("difference-quotient", "partly"), taught("difference-quotient", "worked-example"), checked("difference-quotient", "notquite")],
      {},
      { kind: "teach", factSlug: "difference-quotient", angle: "picture", again: true },
    ],
    ["Move on anyway moves on although it hasn't landed", [taught("difference-quotient"), checked("difference-quotient", "partly")], { movedOn: true }, { kind: "teach", factSlug: "proportional-slope", again: false }],
    ["Explain it differently, before checking, re-teaches from a new angle", [taught("difference-quotient")], { asked: "differently" }, { kind: "teach", factSlug: "difference-quotient", angle: "worked-example", again: true }],
    ["Show me an example asks for a worked example, even after one", [taught("difference-quotient", "worked-example")], { asked: "example" }, { kind: "teach", factSlug: "difference-quotient", angle: "worked-example", again: true }],
  ])("%s", (_, events, last, move) => {
    expect(nextMove(input(events, last))).toMatchObject(move as object);
  });

  it("moves on, leaving the Fact shaky, once every angle has been tried", () => {
    const events = [taught("difference-quotient"), checked("difference-quotient", "notquite"), ...ANGLE_ORDER.flatMap((a) => [taught("difference-quotient", a), checked("difference-quotient", "notquite")])];
    expect(nextMove({ ...input(events, {}), detours: [steppedDown] })).toMatchObject({ kind: "teach", factSlug: "proportional-slope", again: false });
  });

  it("closes once every Fact on the Route has been taught and the last one is settled", () => {
    const events = ROUTE.flatMap((f) => [taught(f.factSlug), checked(f.factSlug, "it")]);
    expect(nextMove(input(events, { stopKey: "base-e", factSlug: "e-slope-one" }))).toEqual({ kind: "close" });
  });

  it("closes after Move on anyway on the last Fact", () => {
    const events = [...ROUTE.slice(0, 2).flatMap((f) => [taught(f.factSlug), checked(f.factSlug, "it")]), taught("e-slope-one"), checked("e-slope-one", "partly")];
    expect(nextMove(input(events, { stopKey: "base-e", factSlug: "e-slope-one", movedOn: true }))).toEqual({ kind: "close" });
  });

  it("never re-teaches a Fact that is no longer on the Route", () => {
    const events = [taught("dropped-fact"), checked("dropped-fact", "notquite")];
    expect(nextMove(input(events, { stopKey: "gone", factSlug: "dropped-fact" }))).toMatchObject({ kind: "teach", factSlug: "difference-quotient", again: false });
  });

  it("re-teaches a learner the judge read as lost from the most concrete angle left, leaving the derivation for last", () => {
    const tried = (["worked-example", "picture", "analogy"] as const).flatMap((a) => [taught("difference-quotient", a), checked("difference-quotient", "notquite")]);
    const lostCheck: FactEvent = { kind: "checked", fact: "difference-quotient", verdict: "notquite", misconception: null, lost: true };
    const after = (events: FactEvent[]) => ({ ...input(events, {}), detours: [steppedDown] });
    expect(nextMove(after([taught("difference-quotient"), lostCheck, ...tried]))).toMatchObject({ kind: "teach", angle: "contrasting-case", again: true });
    expect(nextMove(after([taught("difference-quotient"), checked("difference-quotient", "notquite"), ...tried]))).toMatchObject({ kind: "teach", angle: "derivation", again: true });
  });

  describe("explaining the goal before the close", () => {
    const allLanded = ROUTE.flatMap((f) => [taught(f.factSlug), checked(f.factSlug, "it")]);
    const lastStep = { stopKey: "base-e", factSlug: "e-slope-one" };
    const goal = (g: Partial<NonNullable<PolicyInput["goal"]>>): PolicyInput["goal"] => ({ asked: 0, waiting: false, landed: false, stopped: false, reopen: [], ...g });
    const withGoal = (g: Partial<NonNullable<PolicyInput["goal"]>>, events = allLanded) => ({ ...input(events, lastStep), goal: goal(g) });

    it.each<[string, Partial<NonNullable<PolicyInput["goal"]>>, unknown]>([
      ["asks for the goal once every Fact is settled", {}, { kind: "explain-goal" }],
      ["keeps the explanation in hand while it waits", { asked: 1, waiting: true }, { kind: "explain-goal" }],
      ["closes once the explanation lands", { asked: 1, landed: true }, { kind: "close" }],
      ["closes when the learner chooses to stop", { asked: 1, stopped: true }, { kind: "close" }],
      ["reopens the first Fact the read missed, from an angle not yet tried", { asked: 1, reopen: [ROUTE[1]!, ROUTE[2]!] }, { kind: "teach", factSlug: "proportional-slope", angle: "worked-example", again: true }],
      ["asks again once the missed Facts are taught again", { asked: 1 }, { kind: "explain-goal" }],
      [`closes after ${GOAL_EXPLAINS} goes`, { asked: GOAL_EXPLAINS }, { kind: "close" }],
    ])("%s", (_, g, expected) => {
      expect(nextMove(withGoal(g))).toMatchObject(expected as object);
    });

    it("waits for every Fact to settle before asking", () => {
      expect(nextMove({ ...input([taught("difference-quotient"), checked("difference-quotient", "partly")], {}), goal: goal({}) })).toMatchObject({ kind: "teach", factSlug: "difference-quotient", again: true });
    });

    it("never asks when nothing was taught", () => {
      expect(nextMove({ route: [], models: factModels([]), taught: new Set(), last: null, goal: goal({}) })).toEqual({ kind: "close" });
    });

    it("re-teaches a reopened Fact its own way once every angle has been tried", () => {
      const tried = ANGLE_ORDER.flatMap((a) => [taught("proportional-slope", a), checked("proportional-slope", "it")]);
      expect(nextMove(withGoal({ asked: 1, reopen: [ROUTE[1]!] }, [...allLanded, ...tried]))).toMatchObject({ kind: "teach", factSlug: "proportional-slope", angle: null, again: true });
    });
  });

  it("reaches for angles in one fixed order", () => {
    expect(ANGLE_ORDER).toEqual(["worked-example", "picture", "analogy", "derivation", "contrasting-case"]);
  });
});

describe("foundation detours", () => {
  const missed = (n: number) => [taught("difference-quotient"), ...Array.from({ length: n }, () => checked("difference-quotient", "notquite"))];
  const detour = (d: Partial<NonNullable<PolicyInput["detours"]>[number]> = {}) => ({ ...steppedDown, foundation: ["rise-over-run"], resumed: false, ...d });
  /** The Route with a foundation stop inserted before the first stop. */
  const withFoundation = (i: PolicyInput, slugs = ["rise-over-run"]): PolicyInput => ({ ...i, route: [...slugs.map((s) => ({ stopKey: "slope", factSlug: s })), ...ROUTE] });

  it.each<[string, Partial<NonNullable<PolicyInput["last"]>>, number]>([
    ["the judge names a missing foundation", { needsFoundation: "slope as rise over run" }, 1],
    ["the judge reads the learner as lost", { judgedLost: true }, 1],
    ["the Fact keeps not landing", {}, DETOUR_AFTER_CHECKS],
  ])("steps down to a foundation when %s", (_, last, checks) => {
    expect(nextMove(input(missed(checks), last))).toEqual({ kind: "detour", stopKey: "derivative", factSlug: "difference-quotient", need: last.needsFoundation ?? null });
  });

  it("steps down when the learner presses I'm lost, even before any check", () => {
    const pressed = [taught("difference-quotient"), { kind: "lost" as const, fact: "difference-quotient" }];
    expect(nextMove(input(pressed, { asked: "lost" }))).toEqual({ kind: "detour", stopKey: "derivative", factSlug: "difference-quotient", need: null });
    // Once it has stepped down, I'm lost re-teaches it instead.
    const lostAgain = [taught("difference-quotient", "worked-example"), { kind: "lost" as const, fact: "difference-quotient" }];
    expect(nextMove({ ...input(lostAgain, { asked: "lost" }), detours: [steppedDown] })).toMatchObject({ kind: "teach", factSlug: "difference-quotient", angle: "picture", again: true });
    // Explain it differently and Show me an example stay re-teaches.
    expect(nextMove(input([taught("difference-quotient")], { asked: "example" }))).toMatchObject({ kind: "teach", again: true });
  });

  it("keeps re-teaching a Fact that hasn't landed yet but hasn't kept missing either", () => {
    expect(nextMove(input(missed(DETOUR_AFTER_CHECKS - 1), {}))).toMatchObject({ kind: "teach", again: true });
  });

  it("never steps down from a Fact that landed, one moved past, or one the learner asked about", () => {
    expect(nextMove(input([taught("difference-quotient"), checked("difference-quotient", "it")], { needsFoundation: "x" }))).toMatchObject({ kind: "teach", factSlug: "proportional-slope" });
    expect(nextMove(input(missed(1), { needsFoundation: "x", movedOn: true }))).toMatchObject({ kind: "teach", factSlug: "proportional-slope" });
    expect(nextMove(input(missed(0), { needsFoundation: "x", asked: "differently" }))).toMatchObject({ kind: "teach", again: true });
  });

  it("steps down from a Fact once: after its detour, it is taught again instead", () => {
    const i = withFoundation({ ...input(missed(DETOUR_AFTER_CHECKS), { needsFoundation: "x" }), detours: [detour({ resumed: true })] });
    expect(nextMove(i)).toMatchObject({ kind: "teach", factSlug: "difference-quotient", again: true });
  });

  it("teaches the foundation's Facts first, in order, then resumes the Fact it stepped down from", () => {
    const slugs = ["rise-over-run", "secant-line"];
    const inserted = withFoundation({ ...input(missed(1), { needsFoundation: "x" }), detours: [detour({ foundation: slugs })] }, slugs);
    expect(nextMove(inserted)).toEqual({ kind: "teach", stopKey: "slope", factSlug: "rise-over-run", angle: null, again: false });
    const events = [...missed(1), taught("rise-over-run"), checked("rise-over-run", "it")];
    const midway = withFoundation({ ...input(events, { stopKey: "slope", factSlug: "rise-over-run" }), detours: [detour({ foundation: slugs })] }, slugs);
    expect(nextMove(midway)).toEqual({ kind: "teach", stopKey: "slope", factSlug: "secant-line", angle: null, again: false });
    const done = withFoundation(
      { ...input([...events, taught("secant-line"), checked("secant-line", "it")], { stopKey: "slope", factSlug: "secant-line" }), detours: [detour({ foundation: slugs })] },
      slugs,
    );
    expect(nextMove(done)).toEqual({ kind: "teach", stopKey: "derivative", factSlug: "difference-quotient", angle: "worked-example", again: true });
  });

  it("on a foundation already met, teaches again only its Facts that haven't landed, once, then resumes", () => {
    const slugs = ["rise-over-run", "secant-line"];
    const events = [taught("rise-over-run"), checked("rise-over-run", "it"), taught("secant-line"), { kind: "moved-on" as const, fact: "secant-line" }, ...missed(1)];
    const back = withFoundation({ ...input(events, { needsFoundation: "x" }), detours: [detour({ foundation: slugs, since: new Set() })] }, slugs);
    expect(nextMove(back)).toEqual({ kind: "teach", stopKey: "slope", factSlug: "secant-line", angle: "worked-example", again: true });
    const retaught = withFoundation({ ...back, last: { ...back.last!, stopKey: "slope", factSlug: "secant-line", movedOn: true }, detours: [detour({ foundation: slugs, since: new Set(["secant-line"]) })] }, slugs);
    expect(nextMove(retaught)).toMatchObject({ kind: "teach", factSlug: "difference-quotient", again: true });
  });

  it("re-teaches the Fact when its detour was skipped because the learner already holds the foundation", () => {
    const i = { ...input(missed(1), { needsFoundation: "x" }), detours: [detour({ foundation: [] })] };
    expect(nextMove(i)).toMatchObject({ kind: "teach", factSlug: "difference-quotient", angle: "worked-example", again: true });
  });

  it("nests detours up to a set depth, then re-teaches instead", () => {
    const events = [...missed(1), taught("rise-over-run"), checked("rise-over-run", "notquite")];
    const last = { stopKey: "slope", factSlug: "rise-over-run", needsFoundation: "what a ratio is" };
    const outer = Array.from({ length: MAX_DETOUR_DEPTH - 1 }, (_, n) => detour({ factSlug: `outer-${n}` }));
    const deepest = withFoundation({ ...input(events, last), detours: [...outer, detour()] });
    expect(MAX_DETOUR_DEPTH).toBeGreaterThan(1);
    expect(nextMove({ ...deepest, detours: [detour()] })).toEqual({ kind: "detour", stopKey: "slope", factSlug: "rise-over-run", need: "what a ratio is" });
    expect(nextMove(deepest)).toMatchObject({ kind: "teach", factSlug: "rise-over-run", again: true });
  });
});

describe("after a miss on an options check (#232)", () => {
  const missed = [taught("difference-quotient"), checked("difference-quotient", "partly")];

  it("a check to follow up (Partly, or a contrast that broke) asks a fresh check on the same Fact, with no new teaching", () => {
    expect(nextMove(input(missed, { followUp: "check" }))).toEqual({ kind: "teach", stopKey: "derivative", factSlug: "difference-quotient", angle: null, again: true, checkOnly: true });
  });

  it("a fresh check that misses again is followed by Another go, not a second fresh check", () => {
    const events = [...missed, checked("difference-quotient", "partly")];
    expect(nextMove(input(events, { followUp: "check", recheck: true }))).toMatchObject({ kind: "teach", factSlug: "difference-quotient", angle: "worked-example", again: true });
    expect(nextMove(input(events, { followUp: "check", recheck: true }))).not.toHaveProperty("checkOnly");
  });

  it("still steps down first when the Fact keeps missing", () => {
    const events = [taught("difference-quotient"), ...Array.from({ length: DETOUR_AFTER_CHECKS }, () => checked("difference-quotient", "partly"))];
    expect(nextMove(input(events, { followUp: "check" }))).toMatchObject({ kind: "detour" });
  });

  it.each<[string, TeachingAngle | null | undefined, FactEvent[], TeachingAngle]>([
    ["takes a valid proposed angle", "analogy", missed, "analogy"],
    ["never repeats an angle: a tried one falls back to the fixed order", "worked-example", [...missed, taught("difference-quotient", "worked-example"), checked("difference-quotient", "notquite")], "picture"],
    ["an angle outside the closed set falls back to the fixed order", "interpretive-dance" as TeachingAngle, missed, "worked-example"],
    ["no proposal (empty thinking) falls back to the fixed order", null, missed, "worked-example"],
  ])("the planning call's proposal: %s", (_, proposed, events, angle) => {
    expect(nextMove(input(events, { proposed }))).toMatchObject({ kind: "teach", factSlug: "difference-quotient", angle, again: true });
  });

  it("Show me an example still asks for a worked example, whatever was proposed", () => {
    expect(nextMove(input([taught("difference-quotient", "worked-example")], { asked: "example", proposed: "analogy" }))).toMatchObject({ angle: "worked-example" });
  });
});
