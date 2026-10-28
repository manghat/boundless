import { describe, expect, it } from "vitest";
import { renderReport, type SessionResult } from "./report";
import type { SessionGrade } from "@/lib/learning/schemas";

const grade = (over: Partial<SessionGrade> = {}): SessionGrade => ({
  prematureAdvance: [],
  hunchLeak: [],
  echoAccepted: [],
  factualError: [],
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
  grade: grade({
    prematureAdvance: [
      { step: 1, note: "Moved on after \"no idea\"." },
      { step: 2, note: "Moved on with the wrong idea held." },
    ],
    hunchLeak: [{ step: 3, note: "The hunch named the tilt." }],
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
  grade: grade({ reteach: [{ step: 2, note: "Taught again the same way.", newAngle: false }] }),
};

describe("renderReport", () => {
  const report = renderReport([LOST, EXPERT], { title: "Baseline", date: "2026-10-28", model: "gemini-3.8-flash", promptVersion: "1.2.0" });

  it("gives one row per session with its rubric counts, length, calls, cost and detours", () => {
    expect(report).toContain("| Lost beginner | Explain why Earth has seasons | closed | 9 | 8 | $0.040 | 2 | 1 | 0 | 0 | 0/0 | no | 2 |");
    expect(report).toContain("| Expert | Explain why Earth has seasons | closed | 5 | 6 | $0.020 | 0 | 0 | 0 | 0 | 0/1 | yes | 0 |");
  });

  it("totals the run, with the tutor's cost per Fact that struggled", () => {
    expect(report).toContain("| **All (2)** | | | 14 | 14 | $0.060 | 2 | 1 | 0 | 0 | 0/1 | 1/2 | 2 |");
    // $0.06 of tutor calls over the 2 Facts that didn't land first time
    expect(report).toContain("Tutor cost per struggling Fact: $0.030");
    expect(report).toContain("Harness overhead (persona and grader): $0.030");
  });

  it("lists each session's findings by step", () => {
    expect(report).toContain("- Premature advance, step 2: Moved on with the wrong idea held.");
    expect(report).toContain("- Re-teach (same angle), step 2: Taught again the same way.");
  });

  it("names the run: date, model and prompt version", () => {
    expect(report).toContain("# Baseline");
    expect(report).toContain("gemini-3.8-flash");
    expect(report).toContain("1.2.0");
  });
});
