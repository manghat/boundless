import { describe, expect, it } from "vitest";
import { factModel, factModels, untangleFactModels, untangleFactsToDate, type FactEvent } from "./learner-model";
import type { EdgePart, Judgement, RouteStop, TeachingAngle } from "./schemas";
import { reduce, startUntangle, type UntangleEvent, type UntangleState } from "./untangle";

const taught = (fact: string, angle: TeachingAngle | null = null): FactEvent => ({ kind: "taught", fact, angle });
const checked = (fact: string, verdict: "it" | "partly" | "notquite" | "edge", misconception: string | null = null, extra: { missing?: string[]; diagnostic?: boolean; lost?: boolean } = {}): FactEvent => ({
  kind: "checked",
  fact,
  verdict,
  misconception,
  ...extra,
});

describe("grasp: how well a Fact has landed", () => {
  it.each<[string, FactEvent[], string]>([
    ["nothing happened yet", [], "unseen"],
    ["taught, not yet checked", [taught("f")], "met"],
    ["checked right", [taught("f"), checked("f", "it")], "landed"],
    ["checked partly", [taught("f"), checked("f", "partly")], "shaky"],
    ["checked not quite", [taught("f"), checked("f", "notquite")], "shaky"],
    ["said I don't know", [taught("f"), checked("f", "edge")], "shaky"],
    ["landed, then missed later: the latest decides", [checked("f", "it"), checked("f", "notquite")], "shaky"],
    ["missed, then landed later: the latest decides", [checked("f", "partly"), taught("f"), checked("f", "it")], "landed"],
    ["Move on anyway before it landed", [taught("f"), checked("f", "partly"), { kind: "moved-on", fact: "f" }], "shaky"],
    ["Move on anyway straight after teaching", [taught("f"), { kind: "moved-on", fact: "f" }], "shaky"],
    ["a re-teach after a miss stays shaky", [checked("f", "partly"), taught("f")], "shaky"],
    ["an Edge Finding answer right is never landed", [checked("f", "it", null, { diagnostic: true })], "met"],
    ["an Edge Finding miss alone is only met", [checked("f", "edge", null, { diagnostic: true })], "met"],
    ["checked right but showing a wrong idea: not landed until it gives way", [taught("f"), checked("f", "it", "Seasons come from distance")], "shaky"],
    ["checked right with a wrong idea, then its contrast broke it", [taught("f"), checked("f", "it", "Seasons come from distance"), { kind: "wrong-idea-broke", fact: "f", belief: "seasons come from distance", lands: true }], "landed"],
    ["an Edge Finding answer never overrides a real check", [checked("f", "it"), checked("f", "notquite", null, { diagnostic: true })], "landed"],
  ])("%s", (_, events, grasp) => {
    expect(factModel(factModels(events), "f").grasp).toBe(grasp);
  });

  it("only diagnostic answers count no checks", () => {
    const m = factModel(factModels([checked("f", "it", null, { diagnostic: true }), taught("f"), checked("f", "partly")]), "f");
    expect(m.checks).toBe(1);
  });

  it("keeps each Fact apart", () => {
    const models = factModels([checked("a", "it"), checked("b", "notquite")]);
    expect([factModel(models, "a").grasp, factModel(models, "b").grasp]).toEqual(["landed", "shaky"]);
  });
});

describe("angles tried", () => {
  it("lists each angle once, in the order tried, and ignores teaching with no angle", () => {
    const m = factModel(factModels([taught("f"), taught("f", "analogy"), taught("f", "worked-example"), taught("f", "analogy")]), "f");
    expect(m.anglesTried).toEqual(["analogy", "worked-example"]);
  });
});

describe("open wrong ideas", () => {
  it("a wrong idea shown on a check stays open", () => {
    expect(factModel(factModels([checked("f", "partly", "Slope is the vertical rise")]), "f").openWrongIdeas).toEqual(["Slope is the vertical rise"]);
  });

  it("the same wrong idea, loosely worded, is listed once", () => {
    const m = factModel(factModels([checked("f", "partly", "Slope is the vertical rise"), checked("f", "notquite", "slope is the  vertical rise.")]), "f");
    expect(m.openWrongIdeas).toEqual(["Slope is the vertical rise"]);
  });

  it("closes when its contrast breaks it, leaving others open", () => {
    const m = factModel(
      factModels([checked("f", "partly", "A"), checked("f", "partly", "B"), { kind: "wrong-idea-broke", fact: "f", belief: "a" }]),
      "f",
    );
    expect(m.openWrongIdeas).toEqual(["B"]);
  });

  it("stays open on a check judged right that still shows it (#204 gate: seasons)", () => {
    const m = factModel(factModels([taught("f"), checked("f", "it", "Seasons come from distance")]), "f");
    expect(m).toMatchObject({ grasp: "shaky", openWrongIdeas: ["Seasons come from distance"] });
  });

  it("closes when the Fact lands", () => {
    expect(factModel(factModels([checked("f", "partly", "A"), checked("f", "it")]), "f").openWrongIdeas).toEqual([]);
  });
});

describe("lost, and what was missing", () => {
  it("I'm lost stays until the Fact lands", () => {
    const lost: FactEvent = { kind: "lost", fact: "f" };
    expect(factModel(factModels([taught("f"), lost]), "f").lost).toBe(true);
    expect(factModel(factModels([taught("f"), lost, checked("f", "partly")]), "f").lost).toBe(true);
    expect(factModel(factModels([taught("f"), lost, checked("f", "it")]), "f").lost).toBe(false);
  });

  it("a check the judge read as lost marks the learner lost, until the Fact lands", () => {
    expect(factModel(factModels([taught("f"), checked("f", "notquite", null, { lost: true })]), "f").lost).toBe(true);
    expect(factModel(factModels([taught("f"), checked("f", "notquite", null, { lost: true }), checked("f", "partly")]), "f").lost).toBe(true);
    expect(factModel(factModels([taught("f"), checked("f", "notquite")]), "f").lost).toBe(false);
  });

  it("missing is what the latest real check found missing", () => {
    const m = factModel(factModels([checked("f", "partly", null, { missing: ["why h shrinks"] }), checked("f", "notquite", null, { missing: ["the limit"] })]), "f");
    expect(m.missing).toEqual(["the limit"]);
    expect(factModel(factModels([checked("f", "partly", null, { missing: ["x"] }), checked("f", "it")]), "f").missing).toEqual([]);
  });
});

describe("an Untangle's own picture", () => {
  const stop = (key: string, slugs: string[]): RouteStop => ({
    key,
    label: key,
    definition: "d",
    why: "w",
    role: "core",
    facts: slugs.map((slug) => ({ slug, statement: slug, premises: [], hunch: `${slug}?` })),
  });
  const teachingFor = { resolution: "r", fact: "f", because: "b", steps: [], check: { question: "q?", vocab: [] } };
  const judgement = (verdict: Judgement["verdict"], misconception: string | null = null, contrast: string | null = null): Judgement => ({
    verdict,
    held: verdict === "notquite" ? [] : ["held"],
    missing: verdict === "it" ? [] : ["what was missing"],
    creditedMove: null,
    misconception,
    reply: "r",
    contrast,
  });
  const run = (state: UntangleState, events: UntangleEvent[]) => events.reduce((s, e) => reduce(s, e).state, state);
  const start = (findEdge = false) => startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Explain eˣ", held: {}, known: [] }, { findEdge });
  const lesson = () =>
    run(start(), [{ type: "route-planned", stops: [stop("slope", ["rise-over-run"]), stop("limit", ["what-a-limit-is"])] }, { type: "confirm-route" }]);
  const step = (verdict: Judgement["verdict"], misconception: string | null = null, contrast: string | null = null): UntangleEvent[] => [
    { type: "hunch", text: "a guess" },
    { type: "taught", teaching: teachingFor },
    { type: "answer", answer: "an answer", thinking: "", gut: null },
    { type: "judged", judgement: judgement(verdict, misconception, contrast) },
  ];

  it("reads each Route Fact by its slug: landed, shaky, unseen", () => {
    const models = untangleFactModels(run(lesson(), step("it")));
    expect(factModel(models, "rise-over-run").grasp).toBe("landed");
    expect(factModel(models, "what-a-limit-is").grasp).toBe("unseen");
    const missed = untangleFactModels(run(lesson(), [...step("it"), ...step("partly")]));
    expect(factModel(missed, "what-a-limit-is")).toMatchObject({ grasp: "shaky", missing: ["what was missing"] });
  });

  it("splits what an Untangle settled into landed and shaky, for their practice dates", () => {
    expect(untangleFactsToDate(run(lesson(), step("it")))).toEqual({ shaky: [], landed: ["rise-over-run"] });
    expect(untangleFactsToDate(run(lesson(), [...step("it"), ...step("partly")]))).toEqual({ shaky: ["what-a-limit-is"], landed: ["rise-over-run"] });
  });

  it("I don't know on a check leaves the Fact shaky", () => {
    const state = run(lesson(), [{ type: "hunch", text: "?" }, { type: "taught", teaching: teachingFor }, { type: "answer", answer: "", thinking: "", gut: null, dontKnow: true }]);
    expect(factModel(untangleFactModels(state), "rise-over-run").grasp).toBe("shaky");
  });

  it("a wrong idea its contrast broke is closed; one that held stays open", () => {
    const contrasted = (broke: boolean) =>
      run(lesson(), [
        ...step("partly", "rise is the slope", "What if the run doubles?"),
        { type: "contrast-answer", text: "it halves" },
        { type: "contrast-read", read: { broke, fix: "fix" } },
      ]);
    expect(factModel(untangleFactModels(contrasted(true)), "rise-over-run").openWrongIdeas).toEqual([]);
    expect(factModel(untangleFactModels(contrasted(false)), "rise-over-run").openWrongIdeas).toEqual(["rise is the slope"]);
  });

  it("a check judged right that shows a wrong idea lands only once its contrast breaks it (#204 gate: seasons)", () => {
    const contrasted = (broke: boolean) =>
      run(lesson(), [
        ...step("it", "seasons come from distance", "Why is it summer in Australia in January?"),
        { type: "contrast-answer", text: "hmm" },
        { type: "contrast-read", read: { broke, fix: "fix" } },
      ]);
    const held = contrasted(false);
    expect(held.steps[0]!.judgement!.verdict).toBe("partly");
    expect(factModel(untangleFactModels(held), "rise-over-run")).toMatchObject({ grasp: "shaky", openWrongIdeas: ["seasons come from distance"] });
    const broke = contrasted(true);
    expect(broke.steps[0]!.judgement!.verdict).toBe("it");
    expect(factModel(untangleFactModels(broke), "rise-over-run")).toMatchObject({ grasp: "landed", openWrongIdeas: [] });
  });

  it("reads the angle taught, I'm lost and Move on anyway from the steps", () => {
    const state = run(lesson(), [{ type: "hunch", text: "no idea" }, { type: "taught", teaching: teachingFor }]);
    const marked: UntangleState = { ...state, steps: state.steps.map((s) => ({ ...s, angle: "picture" as const, lost: true, movedOn: true })) };
    expect(factModel(untangleFactModels(marked), "rise-over-run")).toMatchObject({ grasp: "shaky", anglesTried: ["picture"], lost: true });
  });

  it("Edge Finding answers make a Fact met, never landed", () => {
    const part: EdgePart = {
      key: "slope",
      label: "Slope",
      definition: "d",
      why: "w",
      role: "prerequisite",
      questions: [{ factSlug: "rise-over-run", fact: "s", question: "q?", options: ["a", "b"], answer: 0 }],
    };
    const state = run(start(true), [{ type: "edge-planned", parts: [part] }, { type: "edge-answer", choice: 0, thinking: "" }]);
    // Edge Finding's Facts carry their own slugs, apart from the Route's.
    expect(factModel(untangleFactModels(state), "edge-rise-over-run").grasp).toBe("met");
  });
});
