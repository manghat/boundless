import { describe, expect, it } from "vitest";
import { baselineTotals, gateChecks, type GateTotals } from "./gate";

const totals = (over: Partial<GateTotals> = {}): GateTotals => ({
  sessions: 8,
  tutorCostUsd: 0.8,
  wording: { items: 100, flagged: 5, judged: 50, judgeFailing: 4, untaught: 0 },
  optionFaults: 0,
  wrongIdea: { offered: 6, caught: 4 },
  ...over,
});

const status = (checks: ReturnType<typeof gateChecks>, name: string) => checks.find((c) => c.name === name)?.status;

describe("the gate", () => {
  it("passes a run like its baseline", () => {
    const checks = gateChecks(totals(), totals());
    expect(checks.filter((c) => c.status === "fail")).toEqual([]);
  });

  it("fails on any option fault", () => {
    expect(status(gateChecks(totals({ optionFaults: 1 }), totals()), "Option faults")).toBe("fail");
  });

  it("reports filler options, and fails only when they rise against the baseline", () => {
    expect(status(gateChecks(totals({ fillerOptions: 3 }), totals()), "Filler options")).toBe("report");
    expect(status(gateChecks(totals({ fillerOptions: 3 }), totals({ fillerOptions: 3 })), "Filler options")).toBe("pass");
    expect(status(gateChecks(totals({ fillerOptions: 4 }), totals({ fillerOptions: 3 })), "Filler options")).toBe("fail");
    expect(status(gateChecks(totals({ fillerOptions: 3 }), totals()), "Option faults")).toBe("pass");
  });

  it("fails on any core stop emptied, whatever the baseline, and leaves it out when the run didn't count it", () => {
    expect(status(gateChecks(totals({ coreStopsEmptied: 1 }), totals({ coreStopsEmptied: 1 })), "Core stops emptied")).toBe("fail");
    expect(status(gateChecks(totals({ coreStopsEmptied: 0 }), totals()), "Core stops emptied")).toBe("pass");
    expect(status(gateChecks(totals(), totals()), "Core stops emptied")).toBeUndefined();
  });

  it("fails on any untaught term", () => {
    const run = totals({ wording: { ...totals().wording, untaught: 1 } });
    expect(status(gateChecks(run, totals()), "Untaught terms")).toBe("fail");
  });

  it("fails when spend per session rises more than 20%", () => {
    expect(status(gateChecks(totals({ tutorCostUsd: 0.97 }), totals()), "Spend per session")).toBe("fail");
    expect(status(gateChecks(totals({ tutorCostUsd: 0.95 }), totals()), "Spend per session")).toBe("pass");
    expect(status(gateChecks(totals({ sessions: 10, tutorCostUsd: 1.2 }), totals()), "Spend per session")).toBe("pass");
  });

  it("fails when the flagged or judge-failing share rises past its band against the baseline", () => {
    // Baseline: 5 of 100 flagged, 4 of 50 judge-failing. Bands: +10 points flagged, +2 points judge-failing.
    expect(status(gateChecks(totals({ wording: { ...totals().wording, flagged: 15 } }), totals()), "Wording no-regress")).toBe("pass");
    expect(status(gateChecks(totals({ wording: { ...totals().wording, flagged: 16 } }), totals()), "Wording no-regress")).toBe("fail");
    expect(status(gateChecks(totals({ wording: { ...totals().wording, judgeFailing: 5 } }), totals()), "Wording no-regress")).toBe("pass");
    const judged = totals({ wording: { ...totals().wording, judgeFailing: 6 } });
    expect(status(gateChecks(judged, totals()), "Wording no-regress")).toBe("fail");
  });

  it("fails a run over the 10% wording floors", () => {
    const run = totals({ wording: { items: 100, flagged: 30, judged: 50, judgeFailing: 20, untaught: 0 } });
    const checks = gateChecks(run, null);
    expect(status(checks, "Script-flagged items")).toBe("fail");
    expect(status(checks, "Judge-failing items")).toBe("fail");
    expect(checks.find((c) => c.name === "Script-flagged items")?.detail).toMatch(/30%.*over the 10% floor/);
    const under = gateChecks(totals({ wording: { items: 100, flagged: 10, judged: 50, judgeFailing: 5, untaught: 0 } }), null);
    expect(status(under, "Script-flagged items")).toBe("pass");
    expect(status(under, "Judge-failing items")).toBe("pass");
  });

  it("reports wrong idea caught, never failing on it", () => {
    expect(status(gateChecks(totals({ wrongIdea: { offered: 5, caught: 0 } }), totals()), "Wrong idea caught")).toBe("report");
  });

  it("can't compare without a baseline", () => {
    const checks = gateChecks(totals(), null);
    expect(status(checks, "Spend per session")).toBe("report");
    expect(status(checks, "Wording no-regress")).toBe("report");
  });
});

describe("reading a baseline report", () => {
  it("reads the totals a report embeds", () => {
    const md = `# Run\n\n<!-- gate-totals: ${JSON.stringify(totals())} -->\n`;
    expect(baselineTotals(md)).toEqual(totals());
  });

  it("reads sessions and tutor cost from an older report's totals row", () => {
    const md = "| Persona |\n| **All (8)** | | | 91 | 75 | $0.177 | 5 | 3 |\n";
    expect(baselineTotals(md)).toEqual({ sessions: 8, tutorCostUsd: 0.177 });
  });
});

describe("spend with grounded searches", () => {
  const run = { sessions: 2, tutorCostUsd: 0.3, searchCostUsd: 0.1, wording: { items: 0, flagged: 0, judged: 0, judgeFailing: 0, untaught: 0 }, optionFaults: 0, wrongIdea: { offered: 0, caught: 0 } };
  const spend = (t: typeof run, b: Parameters<typeof gateChecks>[1]) => gateChecks(t, b).find((c) => c.name === "Spend per session")!;

  it("compares without the searches, and names them beside it", () => {
    const check = spend(run, { sessions: 2, tutorCostUsd: 0.2 });
    expect(check.status).toBe("pass");
    expect(check.detail).toContain("$0.050 a session on grounded searches");
  });

  it("still fails on a rise elsewhere", () => {
    expect(spend({ ...run, tutorCostUsd: 0.5 }, { sessions: 2, tutorCostUsd: 0.2 }).status).toBe("fail");
  });
});

