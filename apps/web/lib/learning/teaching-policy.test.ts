import { describe, expect, it } from "vitest";
import { factModels, type FactEvent } from "./learner-model";
import { ANGLE_ORDER, nextMove, type PolicyInput } from "./teaching-policy";
import type { TeachingAngle } from "./schemas";

const ROUTE = [
  { stopKey: "derivative", factSlug: "difference-quotient" },
  { stopKey: "exp-rate", factSlug: "proportional-slope" },
  { stopKey: "base-e", factSlug: "e-slope-one" },
];

const taught = (fact: string, angle: TeachingAngle | null = null): FactEvent => ({ kind: "taught", fact, angle });
const checked = (fact: string, verdict: "it" | "partly" | "notquite" | "edge"): FactEvent => ({ kind: "checked", fact, verdict, misconception: null });

function input(events: FactEvent[], last: Partial<NonNullable<PolicyInput["last"]>> | null, taughtSlugs?: string[]): PolicyInput {
  return {
    route: ROUTE,
    models: factModels(events),
    taught: new Set(taughtSlugs ?? events.filter((e) => e.kind === "taught").map((e) => e.fact)),
    last: last && { stopKey: "derivative", factSlug: "difference-quotient", asked: null, movedOn: false, contrast: null, ...last },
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
    ["I'm lost re-teaches from a new angle", [taught("difference-quotient", "worked-example"), { kind: "lost", fact: "difference-quotient" }], { asked: "lost" }, { kind: "teach", factSlug: "difference-quotient", angle: "picture", again: true }],
    ["Show me an example asks for a worked example, even after one", [taught("difference-quotient", "worked-example")], { asked: "example" }, { kind: "teach", factSlug: "difference-quotient", angle: "worked-example", again: true }],
    ["a new wrong idea gets its contrast question first", [taught("difference-quotient"), checked("difference-quotient", "partly")], { contrast: "What if the curve is flat?" }, { kind: "contrast", question: "What if the curve is flat?" }],
  ])("%s", (_, events, last, move) => {
    expect(nextMove(input(events, last))).toMatchObject(move as object);
  });

  it("moves on, leaving the Fact shaky, once every angle has been tried", () => {
    const events = [taught("difference-quotient"), checked("difference-quotient", "notquite"), ...ANGLE_ORDER.flatMap((a) => [taught("difference-quotient", a), checked("difference-quotient", "notquite")])];
    expect(nextMove(input(events, {}))).toMatchObject({ kind: "teach", factSlug: "proportional-slope", again: false });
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
    expect(nextMove(input([taught("difference-quotient"), lostCheck, ...tried], {}))).toMatchObject({ kind: "teach", angle: "contrasting-case", again: true });
    expect(nextMove(input([taught("difference-quotient"), checked("difference-quotient", "notquite"), ...tried], {}))).toMatchObject({ kind: "teach", angle: "derivation", again: true });
  });

  it("reaches for angles in one fixed order", () => {
    expect(ANGLE_ORDER).toEqual(["worked-example", "picture", "analogy", "derivation", "contrasting-case"]);
  });
});
