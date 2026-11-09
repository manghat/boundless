import { describe, expect, it } from "vitest";
import { emptiedCoreStops, renderReport, runTotals, teachingCallTotals, type SessionResult } from "./report";
import type { AiCallRecord } from "@/lib/learning/cost";
import type { SessionGrade } from "@/lib/learning/schemas";

const grade = (over: Partial<SessionGrade> = {}): SessionGrade => ({
  prematureAdvance: [],
  hunchLeak: [],
  echoAccepted: [],
  factualError: [],
  interactiveWrong: [],
  reteach: [],
  goalLanded: true,
  summary: "Fine.",
  ...over,
});

const LOST: SessionResult = {
  persona: "Lost beginner",
  outcome: "Explain why Earth has seasons",
  endedBy: "closed",
  learnerTurns: 9,
  tutorCalls: 8,
  tutorCostUsd: 0.04,
  harnessCostUsd: 0.02,
  factsTaught: 3,
  factsStruggled: 2,
  detours: 2,
  interactives: { teachings: 4, shown: 1, none: 2, dropped: 1, dropReasons: ["check: leaks the answer"] },
  teachingCalls: { teach: { calls: 4, ms: 20_000, usd: 0.012 }, check: { calls: 4, ms: 6_000, usd: 0.004 } },
  grade: grade({
    prematureAdvance: [
      { step: 1, note: "Moved on after \"no idea\"." },
      { step: 2, note: "Moved on with the wrong idea held." },
    ],
    hunchLeak: [{ step: 3, note: "The hunch named the tilt." }],
    interactiveWrong: [{ step: 2, note: "The slider label says \"more direct\"." }],
    goalLanded: false,
    summary: "Never stopped to re-teach.",
  }),
};

const EXPERT: SessionResult = {
  persona: "Expert",
  outcome: "Explain why Earth has seasons",
  endedBy: "closed",
  learnerTurns: 5,
  tutorCalls: 6,
  tutorCostUsd: 0.02,
  harnessCostUsd: 0.01,
  factsTaught: 2,
  factsStruggled: 0,
  interactives: { teachings: 2, shown: 1, none: 0, dropped: 1, dropReasons: ["deterministic: figure off-canvas"] },
  teachingCalls: { teach: { calls: 2, ms: 8_000, usd: 0.006 }, check: { calls: 2, ms: 2_000, usd: 0.002 } },
  grade: grade({ reteach: [{ step: 2, note: "Taught again the same way.", newAngle: false }] }),
};

describe("renderReport", () => {
  const report = renderReport([LOST, EXPERT], { title: "Baseline", date: "2026-10-28", model: "gemini-3.8-flash", promptVersion: "1.2.0" });

  it("gives one row per session with its rubric counts, length, calls, cost and detours", () => {
    expect(report).toContain("| Lost beginner | Explain why Earth has seasons | closed | 9 | 8 | $0.040 | 2 | 1 | 0 | 0 | 1 | 0/0 | no | 2 |");
    expect(report).toContain("| Expert | Explain why Earth has seasons | closed | 5 | 6 | $0.020 | 0 | 0 | 0 | 0 | 0 | 0/1 | yes | 0 |");
  });

  it("totals the run, with the tutor's cost per Fact that struggled", () => {
    expect(report).toContain("| **All (2)** | | | 14 | 14 | $0.060 | 2 | 1 | 0 | 0 | 1 | 0/1 | 1/2 | 2 |");
    // $0.06 of tutor calls over the 2 Facts that didn't land first time
    expect(report).toContain("Tutor cost per struggling Fact: $0.030");
    expect(report).toContain("Harness overhead (persona and grader): $0.030");
  });

  it("lists each session's findings by step", () => {
    expect(report).toContain("- Premature advance, step 2: Moved on with the wrong idea held.");
    expect(report).toContain("- Re-teach (same angle), step 2: Taught again the same way.");
    expect(report).toContain('- Interactive wrong/leaks, step 2: The slider label says "more direct".');
    expect(report).toContain("- Interactives dropped: check: leaks the answer ×1.");
  });

  it("counts interactives per session: shown, none and dropped, with latency and cost per teaching", () => {
    // Lost beginner: 20 s and $0.012 over 4 teachings to write, 6 s and $0.004 to check
    expect(report).toContain("| Lost beginner | Explain why Earth has seasons | 4 | 1 | 2 | 1 | 5.0 s | 1.5 s | $0.003 | $0.001 |");
    expect(report).toContain("| Expert | Explain why Earth has seasons | 2 | 1 | 0 | 1 | 4.0 s | 1.0 s | $0.003 | $0.001 |");
    expect(report).toContain("| **All (2)** | | 6 | 2 | 2 | 2 | 4.7 s | 1.3 s | $0.003 | $0.001 |");
  });

  it("gives the run's interactive, null and drop rates, with the drop reasons", () => {
    expect(report).toContain(
      "Interactive rate: 33% of teachings. Null rate: 33% of teachings. Drop rate: 50% of the 4 interactives the tutor gave (check: leaks the answer ×1, deterministic: figure off-canvas ×1).",
    );
  });

  it("counts the Facts dropped as unsourced and the groundless endings, and names each Fact dropped", () => {
    const planned: SessionResult = { ...EXPERT, unsourced: [{ planned: 4, facts: ["A corner lifts straight up.", "An edge stays put.", "U moves the top."], stops: 1, emptied: [{ key: "corners", label: "Corners", role: "core" }], plan: "route" }, { planned: 2, facts: [], stops: 0, emptied: [], plan: "route" }] };
    const none: SessionResult = { ...EXPERT, endedBy: "groundless", unsourced: [{ planned: 6, facts: [], stops: 0, emptied: [], plan: "route" }] };
    const out = renderReport([planned, none], { title: "Drops", date: "2026-11-07", model: "m", promptVersion: "1.23.0" });
    expect(out).toContain("Facts dropped as unsourced: 3 of 12 planned (25%), 1 stop(s) emptied, 1 of 2 sessions losing most of a plan. Groundless endings: 1.");
    expect(out).toContain("- Fact dropped as unsourced: A corner lifts straight up.");
  });

  it("names each core stop a drop emptied, by Route and plan, and leaves out prerequisite stops and a detour's foundation", () => {
    const tripped: SessionResult = {
      ...EXPERT,
      unsourced: [
        { planned: 5, facts: ["x"], stops: 0, emptied: [], plan: "route" },
        { planned: 5, facts: ["x", "y"], stops: 2, emptied: [{ key: "corners", label: "Corners", role: "core" }, { key: "notation", label: "Notation", role: "prerequisite" }], plan: "route" },
        { planned: 1, facts: ["z"], stops: 1, emptied: [{ key: "turns", label: "Turns", role: "core" }], plan: "foundation" },
      ],
    };
    expect(emptiedCoreStops([tripped, EXPERT])).toEqual(['Expert · Explain why Earth has seasons, plan 2: "Corners" (`corners`)']);
    expect(runTotals([tripped]).coreStopsEmptied).toBe(1);
    expect(runTotals([{ ...EXPERT, unsourced: [] }]).coreStopsEmptied).toBe(0);
    // A run from before drops were counted has no count, so the gate leaves the check out.
    expect(runTotals([EXPERT]).coreStopsEmptied).toBeUndefined();
  });

  it("reads results and grades from before interactives without failing", () => {
    const { interactiveWrong: _, ...oldGrade } = grade();
    const old: SessionResult = { ...EXPERT, interactives: undefined, teachingCalls: undefined, grade: oldGrade as SessionGrade };
    const out = renderReport([old], { title: "Old", date: "2026-10-28", model: "m", promptVersion: "1.0.0" });
    expect(out).toContain("| Expert | Explain why Earth has seasons | closed | 5 | 6 | $0.020 | 0 | 0 | 0 | 0 | 0 | 0/0 | yes | 0 |");
    expect(out).toContain("| Expert | Explain why Earth has seasons | 0 | 0 | 0 | 0 | – | – | – | – |");
    expect(out).toContain("Interactive rate: –");
  });

  it("names the run: date, model and prompt version", () => {
    expect(report).toContain("# Baseline");
    expect(report).toContain("gemini-3.8-flash");
    expect(report).toContain("1.2.0");
  });
});

describe("teachingCallTotals", () => {
  const call = (name: string | undefined, latencyMs?: number): AiCallRecord => ({ model: "m", name, latencyMs, inputTokens: 0, cachedInputTokens: 0, outputTokens: 0, searchQueries: 0 });

  it("sums the teaching and teaching-check calls by name, leaving the others out", () => {
    const totals = teachingCallTotals([call("teaching", 4000), call("teachingcheck", 1200), call("judgement", 900), call("teaching", 3000), call(undefined, 50)], () => 0.001);
    expect(totals.teach).toEqual({ calls: 2, ms: 7000, usd: 0.002 });
    expect(totals.check).toEqual({ calls: 1, ms: 1200, usd: 0.001 });
  });

  it("counts an untimed call as no latency, never as NaN", () => {
    expect(teachingCallTotals([call("teaching")], () => 0).teach.ms).toBe(0);
  });
});
