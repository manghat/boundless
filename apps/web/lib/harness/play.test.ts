import { NO_SOURCES } from "@/lib/learning/grounding";
import { describe, expect, it } from "vitest";
import { playSession, sessionTranscript, stepInteractive, type Learner, type LearnerAsk } from "./play";
import type { UntangleState } from "@/lib/learning/untangle";
import type { UntangleTutor } from "@/lib/learning/untangle";
import type { GoalRead, RouteStop, UntangleJudgement as Judgement } from "@/lib/learning/schemas";

const STOP: RouteStop = {
  key: "seasons-tilt",
  label: "Axial tilt",
  definition: "Earth's axis leans about 23 degrees from upright.",
  why: "It is why seasons happen.",
  role: "core",
  facts: [
    { slug: "tilt-angle", statement: "Earth's axis is tilted about 23 degrees.", premises: [], hunch: "Is Earth upright as it orbits?" },
    { slug: "tilt-sunlight", statement: "Tilt changes how directly sunlight hits.", premises: ["tilt-angle"], hunch: "What does a slanted torch beam do?" },
  ],
};

const FOUNDATION: RouteStop = {
  key: "earth-orbit",
  label: "Earth's orbit",
  definition: "Earth travels around the Sun once a year.",
  why: "Tilt only matters as Earth goes round.",
  role: "prerequisite",
  facts: [{ slug: "orbit-year", statement: "Earth goes once around the Sun each year.", premises: [], hunch: "How long does one trip around the Sun take?" }],
};

const said = (verdict: Judgement["verdict"], misconception: string | null = null): Judgement => ({
  verdict,
  held: verdict === "notquite" ? [] : ["Something held."],
  missing: verdict === "it" ? [] : ["The why."],
  creditedMove: null,
  misconception,
  reply: "Thanks.",
  contrast: misconception ? "What about the southern hemisphere?" : null,
});

const LANDED: GoalRead = { landed: true, missed: [], misconception: null, reply: "That holds together." };

/** A fake tutor: one Edge Finding part, one stop of two Facts, the given verdicts in order, then the given reads of the explained goal. */
function fakeTutor(verdicts: Judgement[], reads: GoalRead[] = []): UntangleTutor {
  let n = 0;
  let r = 0;
  return {
    findEdge: async () => [
      {
        key: "seasons-tilt",
        label: "Axial tilt",
        definition: STOP.definition,
        why: STOP.why,
        role: "core",
        questions: [{ factSlug: "tilt", fact: "Earth is tilted.", question: "Is Earth tilted?", options: ["Yes", "No"], answer: 0 }],
      },
    ],
    planRoute: async () => ({ stops: [STOP], sources: NO_SOURCES }),
    planFoundation: async () => ({ stop: FOUNDATION, sources: NO_SOURCES }),
    teachStep: async (ctx) => ({
      resolution: "Good guess.",
      fact: ctx.current!.fact.statement,
      because: "Because.",
      steps: [],
      check: { question: `Why does ${ctx.current!.fact.slug} matter?`, vocab: [] },
    }),
    judge: async () => verdicts[n++] ?? said("it"),
    judgePick: async () => ({ rightForWrongReason: false, wrongIdeaHeld: false, missing: null, creditedMove: null, quote: null, lost: false, needsFoundation: null }),
    readContrast: async () => ({ broke: true, fix: "See how it flips." }),
    writeCheck: async (ctx) => ctx.current!.recheckOf!,
    writeContrast: async () => ({ question: "And in July?", options: ["Summer", "Winter"], right: 0, fix: "See how it flips." }),
    planNext: async () => ({ missKind: null, wrongIdeaDepth: null, angle: null, belief: null }),
    readGoal: async () => reads[r++] ?? LANDED,
    teachableMoment: async () => ({ lean: "You leaned on distance.", start: "Next starts there." }),
  };
}

/** A learner who says the same things every time, keeping what they were asked. */
function scriptedLearner(): Learner & { asked: LearnerAsk[] } {
  const asked: LearnerAsk[] = [];
  return {
    asked,
    respond: async (ask) => {
      asked.push(ask);
      if (ask.kind === "edge") return { kind: "edge", choice: null, thinking: "No idea." };
      if (ask.kind === "hunch") return { kind: "hunch", text: "Maybe it leans?" };
      if (ask.kind === "check") return { kind: "check", answer: "Because sunlight spreads out.", thinking: "", dontKnow: false };
      if (ask.kind === "goal") return { kind: "goal", text: "The tilt spreads sunlight thinner in winter." };
      return { kind: "contrast", text: "Then it would be winter there." };
    },
  };
}

const OUTCOME = { id: "seasons", label: "Explain why the seasons happen" };

describe("playSession", () => {
  it("plays a learner through Edge Finding, the Route and the close, counting turns and tutor calls", async () => {
    const learner = scriptedLearner();
    const run = await playSession({ outcome: OUTCOME, learner, tutor: fakeTutor([said("it"), said("it")]) });

    expect(run.endedBy).toBe("closed");
    expect(run.state.status).toBe("closed");
    expect(learner.asked.map((a) => a.kind)).toEqual(["edge", "hunch", "check", "hunch", "check", "goal"]);
    expect(run.learnerTurns).toBe(6);
    // edge plan, route, two teachings, two judgements, reading the explained goal, the close
    expect(run.tutorCalls).toEqual({ findEdge: 1, planRoute: 1, teachStep: 2, judge: 2, readGoal: 1, teachableMoment: 1 });
    expect(run.transcript).toContain("## Explain the goal");
    expect(run.transcript).toContain("Because sunlight spreads out.");
    expect(run.transcript).toContain("Earth's axis is tilted about 23 degrees.");
  });

  it("answers a contrast question when a check shows a new wrong idea", async () => {
    const learner = scriptedLearner();
    const run = await playSession({ outcome: OUTCOME, learner, tutor: fakeTutor([said("notquite", "closer to the sun is summer"), said("it")]) });

    // The Fact that didn't land is taught again (a second check on it) before the next Fact's hunch.
    expect(learner.asked.map((a) => a.kind)).toEqual(["edge", "hunch", "check", "contrast", "check", "hunch", "check", "goal"]);
    expect(run.transcript).toContain("closer to the sun is summer");
    expect(run.transcript).toContain("Then it would be winter there.");
    expect(run.transcript).toContain("another go at the same Fact");
    expect(run.facts).toEqual({ taught: 2, struggled: 1 });
  });

  it("lets the learner press the page's controls, and shows them in the transcript", async () => {
    const asked: LearnerAsk[] = [];
    const presses = ["lost", "move-on"] as const;
    const learner: Learner = {
      respond: async (ask) => {
        asked.push(ask);
        if (ask.kind === "edge") return { kind: "edge", choice: null, thinking: "" };
        if (ask.kind === "hunch") return { kind: "hunch", text: "No idea." };
        if (ask.kind === "check") {
          const control = presses[asked.filter((a) => a.kind === "check").length - 1] ?? null;
          return { kind: "check", answer: "Because sunlight spreads out.", thinking: "", dontKnow: false, control };
        }
        if (ask.kind === "goal") return { kind: "goal", text: "", stop: true };
        return { kind: "contrast", text: "?" };
      },
    };
    const run = await playSession({ outcome: OUTCOME, learner, tutor: fakeTutor([said("it")]) });

    expect(run.endedBy).toBe("closed");
    // I'm lost steps down to the foundation (moved past there), then the tilt Fact is taken up again.
    expect(run.detours).toBe(1);
    expect(asked.flatMap((a) => (a.kind === "check" ? [a.attempt] : []))).toEqual([1, 1, 2, 1]);
    expect(run.transcript).toContain("Learner pressed: I'm lost");
    expect(run.transcript).toContain("Learner pressed: Move on anyway");
    expect(run.transcript).toContain("angle: worked-example");
    expect(run.transcript).toContain("Learner pressed: Stop here");
  });

  it("explains the goal, answers the reopened Fact's check, and explains it again before the close", async () => {
    const learner = scriptedLearner();
    const missed: GoalRead = { landed: false, misconception: null, missed: ["tilt-sunlight"], reply: "Let's go back over the sunlight part." };
    const run = await playSession({ outcome: OUTCOME, learner, tutor: fakeTutor([said("it"), said("it"), said("it")], [missed, LANDED]) });

    expect(run.endedBy).toBe("closed");
    expect(learner.asked.map((a) => a.kind)).toEqual(["edge", "hunch", "check", "hunch", "check", "goal", "check", "goal"]);
    expect(learner.asked.at(-1)).toMatchObject({ kind: "goal", goal: OUTCOME.label, reply: missed.reply });
    expect(run.tutorCalls).toMatchObject({ readGoal: 2, teachStep: 3 });
    expect(run.transcript).toContain("[missed, reopened: tilt-sunlight]");
  });

  it("plays a detour: the foundation stop is taught first, the Fact is taken up again, and the report counts it", async () => {
    const learner = scriptedLearner();
    const run = await playSession({ outcome: OUTCOME, learner, tutor: fakeTutor([{ ...said("notquite"), needsFoundation: "that Earth goes round the Sun" }]) });

    expect(run.endedBy).toBe("closed");
    expect(run.tutorCalls.planFoundation).toBe(1);
    expect(run.detours).toBe(1);
    // The tilt Fact's check, the foundation's hunch and check, the tilt Fact again (its second go), the next Fact, then the goal.
    expect(learner.asked.map((a) => a.kind)).toEqual(["edge", "hunch", "check", "hunch", "check", "check", "hunch", "check", "goal"]);
    expect(learner.asked.flatMap((a) => (a.kind === "check" ? [a.attempt] : []))).toEqual([1, 1, 2, 1]);
    expect(run.transcript).toContain("Detour: stepping down from Axial tilt to Earth's orbit (missing: that Earth goes round the Sun)");
    expect(run.transcript).toContain("1. Earth's orbit (detour)");
  });

  it("steps down when the judge reads the learner as lost and names the missing foundation", async () => {
    const learner = scriptedLearner();
    const run = await playSession({ outcome: OUTCOME, learner, tutor: fakeTutor([{ ...said("notquite"), lost: true, needsFoundation: "that Earth goes round the Sun" }]) });

    expect(run.endedBy).toBe("closed");
    expect(run.tutorCalls.planFoundation).toBe(1);
    expect(run.detours).toBe(1);
    expect(run.transcript).toContain("Detour: stepping down from Axial tilt to Earth's orbit (missing: that Earth goes round the Sun)");
  });

  it("tells the learner which go at a Fact each check is", async () => {
    const learner = scriptedLearner();
    await playSession({ outcome: OUTCOME, learner, tutor: fakeTutor([said("it"), said("it")]) });

    expect(learner.asked.flatMap((a) => (a.kind === "check" ? [a.attempt] : []))).toEqual([1, 1]);
  });

  it("stops at the turn cap rather than running forever", async () => {
    const run = await playSession({ outcome: OUTCOME, learner: scriptedLearner(), tutor: fakeTutor([]), maxTurns: 2 });

    expect(run.endedBy).toBe("turn-cap");
    expect(run.learnerTurns).toBe(2);
  });

  it("plays a check with options as a pick: the ask lists them, the call comes from the pick, and only the grader sees the tags", async () => {
    const asked: LearnerAsk[] = [];
    const learner: Learner = {
      respond: async (ask) => {
        asked.push(ask);
        if (ask.kind === "edge") return { kind: "edge", choice: null, thinking: "" };
        if (ask.kind === "hunch") return { kind: "hunch", text: "", pick: null };
        if (ask.kind === "check") return { kind: "check", answer: "", thinking: "", dontKnow: false, gut: "sure", pick: 0 };
        if (ask.kind === "goal") return { kind: "goal", text: "The tilt." };
        return { kind: "contrast", text: "", pick: 0, thinking: "" };
      },
    };
    const options = [
      { text: "It slants the light", wrongIdea: null, reply: "Yes: slanted light spreads out." },
      { text: "It brings us nearer", wrongIdea: "nearer is warmer", reply: "Distance barely changes." },
    ];
    const tutor = fakeTutor([]);
    const withOptions: UntangleTutor = {
      ...tutor,
      teachStep: async (ctx) => ({ ...(await tutor.teachStep(ctx)), check: { question: "What does the tilt do?", vocab: [], options, right: 0 } }),
    };
    const run = await playSession({ outcome: OUTCOME, learner, tutor: withOptions });

    expect(run.endedBy).toBe("closed");
    expect(asked.find((a) => a.kind === "check")).toMatchObject({ options: ["It slants the light", "It brings us nearer"] });
    expect(run.tutorCalls.judge).toBeUndefined();
    expect(run.tutorCalls.judgePick).toBeUndefined();
    expect(run.transcript).toContain("Learner picked: (1) It slants the light, gut: sure");
    expect(run.transcript).toContain("(2) It brings us nearer [wrong idea: nearer is warmer]");
    expect(asked.at(-1)!.soFar).not.toContain("nearer is warmer");
  });

  it("shows the learner only what the page would show: no wrong idea Broadly suspects", async () => {
    const learner = scriptedLearner();
    await playSession({ outcome: OUTCOME, learner, tutor: fakeTutor([said("notquite", "closer to the sun is summer"), said("it")]) });

    const contrast = learner.asked.find((a) => a.kind === "contrast")!;
    expect(contrast.soFar).not.toContain("closer to the sun is summer");
  });
});

describe("interactives in a played session", () => {
  type Step = UntangleState["steps"][number];
  const TEACHING = { resolution: "r", fact: "f", because: "b", steps: [], check: { question: "q?", vocab: [] } };
  const step = (extra: Record<string, unknown> = {}, teachingExtra: Record<string, unknown> = {}): Step =>
    ({ stopKey: "s", factSlug: "f", hunch: { prompt: "h", answer: null }, teaching: { ...TEACHING, ...teachingExtra }, check: null, judgement: null, ...extra }) as unknown as Step;
  const PLOT = { kind: "plot", expr: "x^2" };

  it("reads a step's interactive loosely: on the step or its teaching, dropped with a reason, or none", () => {
    expect(stepInteractive(step())).toEqual({ kind: "none" });
    expect(stepInteractive(step({}, { interactive: null }))).toEqual({ kind: "none" });
    expect(stepInteractive(step({}, { interactive: PLOT }))).toEqual({ kind: "shown", spec: PLOT });
    expect(stepInteractive(step({ interactive: PLOT }))).toEqual({ kind: "shown", spec: PLOT });
    expect(stepInteractive(step({ interactiveDropped: "check" }, { interactive: PLOT }))).toEqual({ kind: "dropped", reason: "check" });
    expect(stepInteractive(step({ interactiveDropped: { reason: "deterministic", detail: "off-canvas" } }))).toEqual({ kind: "dropped", reason: "deterministic" });
    expect(stepInteractive(step({ interactiveDropped: {} }))).toEqual({ kind: "dropped", reason: "unspecified" });
  });

  it("counts every teaching as having no interactive when the tutor gives none", async () => {
    const run = await playSession({ outcome: OUTCOME, learner: scriptedLearner(), tutor: fakeTutor([said("it"), said("it")]) });

    expect(run.interactives).toEqual({ teachings: 2, shown: 0, none: 2, dropped: 0, dropReasons: [] });
    expect(run.transcript).not.toContain("Broadly (interactive)");
  });

  it("shows an interactive in the transcript, and a dropped one in words, its reason to the grader alone", async () => {
    const run = await playSession({ outcome: OUTCOME, learner: scriptedLearner(), tutor: fakeTutor([said("it"), said("it")]) });
    const [first, second] = run.state.steps;
    const state = { ...run.state, steps: [{ ...first!, teaching: { ...first!.teaching!, interactive: PLOT } }, { ...second!, interactiveDropped: "check" }] } as unknown as UntangleState;

    const grader = sessionTranscript(state);
    const learner = sessionTranscript(state, { asLearner: true });
    expect(grader).toContain(`Broadly (interactive): ${JSON.stringify(PLOT)}`);
    expect(grader).toContain("Broadly: The hands-on part didn't build, so here it is in words. [interactive dropped: check]");
    expect(learner).toContain("The hands-on part didn't build, so here it is in words.");
    expect(learner).not.toContain("[interactive dropped");
  });
});

describe("playing an articulated outcome", () => {
  it("hands the tutor the capability and the statement's other parts, as the app does", async () => {
    const seen: unknown[] = [];
    const base = fakeTutor([said("it"), said("it")]);
    const tutor: UntangleTutor = { ...base, planRoute: async (ctx) => (seen.push({ goal: ctx.goal, aim: ctx.aim }), base.planRoute(ctx)) };
    const statement = { capability: "Explain why Earth has seasons", shownBy: "explaining with a torch and a ball why June is cold in Australia", kind: "understand" as const, purpose: "To teach someone" };
    await playSession({ outcome: { ...OUTCOME, statement }, learner: scriptedLearner(), tutor });
    expect(seen[0]).toEqual({ goal: statement.capability, aim: { shownBy: statement.shownBy, kind: "understand", purpose: "To teach someone" } });
  });

  it("plays a label-only outcome exactly as before, with no parts", async () => {
    const seen: unknown[] = [];
    const base = fakeTutor([said("it"), said("it")]);
    const tutor: UntangleTutor = { ...base, planRoute: async (ctx) => (seen.push(ctx.aim), base.planRoute(ctx)) };
    await playSession({ outcome: OUTCOME, learner: scriptedLearner(), tutor });
    expect(seen[0]).toBeNull();
  });
});
