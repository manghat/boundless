import { describe, expect, it } from "vitest";
import {
  DESK_FOLLOW_UPS,
  dueAtFor,
  deskFollowUps,
  followUpLine,
  followUpResult,
  followUpsToRevive,
  followUpsToSchedule,
  heldUp,
  heldUpLine,
  laterDueAt,
  markHeldUp,
  newlyDemonstrated,
  nextRound,
  repairableMisconceptions,
  reopenProposal,
} from "./follow-ups";
import type { EvidenceAssessment } from "./schemas";

const DAY = 24 * 60 * 60 * 1000;
const now = new Date("2026-10-20T09:00:00Z");
const daysFrom = (d: Date | null) => (d ? (d.getTime() - now.getTime()) / DAY : null);

describe("dueAtFor", () => {
  it("spaces the rounds about 3, 10 and 30 days out", () => {
    expect([1, 2, 3].map((r) => daysFrom(dueAtFor(r, now)))).toEqual([3, 10, 30]);
  });

  it("has nothing past the last round", () => {
    expect(dueAtFor(4, now)).toBeNull();
    expect(dueAtFor(0, now)).toBeNull();
  });
});

describe("newlyDemonstrated", () => {
  const before = { a: { state: "demonstrated" as const, evidenceIds: [], updatedAt: "" }, b: { state: "engaged" as const, evidenceIds: [], updatedAt: "" } };

  it("is only nodes that just became demonstrated", () => {
    const accepted = [
      { nodeId: "a", to: "demonstrated" as const },
      { nodeId: "b", to: "demonstrated" as const },
      { nodeId: "c", to: "engaged" as const },
      { nodeId: "d", to: "demonstrated" as const },
      { nodeId: "d", to: "demonstrated" as const },
    ];
    expect(newlyDemonstrated(before, accepted)).toEqual(["b", "d"]);
  });
});

describe("followUpsToSchedule", () => {
  it("schedules round 1 per node, due in about 3 days", () => {
    const out = followUpsToSchedule(["a", "b"], 1, [], now);
    expect(out.map((f) => [f.nodeId, f.round, daysFrom(f.dueAt)])).toEqual([
      ["a", 1, 3],
      ["b", 1, 3],
    ]);
  });

  it("never duplicates a follow-up for the same node and round", () => {
    const out = followUpsToSchedule(["a", "a", "b", "c"], 2, [{ nodeId: "b", round: 2 }, { nodeId: "c", round: 1 }], now);
    expect(out.map((f) => f.nodeId)).toEqual(["a", "c"]);
    expect(out.every((f) => daysFrom(f.dueAt) === 10)).toBe(true);
  });

  it("stops after the last round", () => {
    expect(followUpsToSchedule(["a"], 4, [], now)).toEqual([]);
  });
});

describe("deskFollowUps", () => {
  const row = (id: string, dueDays: number, over: Partial<{ status: string; nodeLabel: string | null }> = {}) => ({
    id,
    status: "scheduled",
    nodeLabel: "Bias",
    dueAt: new Date(now.getTime() + dueDays * DAY),
    ...over,
  });

  it("shows at most two due follow-ups, earliest first", () => {
    const out = deskFollowUps([row("late", -1), row("early", -9), row("mid", -4), row("future", 2)], now);
    expect(out.map((r) => r.id)).toEqual(["early", "mid"]);
    expect(out).toHaveLength(DESK_FOLLOW_UPS);
  });

  it("is empty when nothing is due, and skips done rounds and nodes no longer on the map", () => {
    expect(deskFollowUps([row("future", 1)], now)).toEqual([]);
    expect(deskFollowUps([row("done", -1, { status: "done" }), row("gone", -1, { nodeLabel: null })], now)).toEqual([]);
  });
});

describe("followUpLine", () => {
  it("is warm and never counts or scolds", () => {
    const lines = [1, 2, 3, 7].map((r) => followUpLine(r, "Bias"));
    for (const l of lines) {
      expect(l).toContain("Bias");
      expect(l).not.toMatch(/overdue|late|missed|streak|\d+ (follow|challenge)/i);
    }
  });
});

const read = (over: Partial<EvidenceAssessment> = {}): EvidenceAssessment => ({
  headline: "",
  demonstrated: [],
  rubric: [],
  misconceptions: [],
  proposedUpdates: [],
  nextStep: "",
  ...over,
});
const solid = read({ demonstrated: [{ nodeId: "bias", strength: "solid", quote: "it shifts the threshold" }] });
const wobbly = read({
  demonstrated: [{ nodeId: "bias", strength: "emerging", quote: "it's a sort of weight" }],
  misconceptions: [{ nodeId: "bias", belief: "Bias scales the input like a weight.", repair: "Rewatch the threshold moment and sketch one neuron." }],
  proposedUpdates: [{ nodeId: "bias", to: "engaged", reason: "The new setting surfaced a fuzzier picture of what bias does." }],
});

describe("heldUp and reopenProposal", () => {
  it("holds up only when the node is shown solidly", () => {
    expect(heldUp("bias", solid)).toBe(true);
    expect(heldUp("bias", read({ demonstrated: [{ nodeId: "bias", strength: "strong", quote: "" }] }))).toBe(true);
    expect(heldUp("bias", wobbly)).toBe(false);
    expect(heldUp("bias", undefined)).toBe(false);
  });

  it("proposes a move back only with a reason and a repair for its own node", () => {
    expect(reopenProposal("bias", wobbly)).toEqual({
      nodeId: "bias",
      to: "engaged",
      reason: "The new setting surfaced a fuzzier picture of what bias does.",
      repair: "Rewatch the threshold moment and sketch one neuron.",
    });
    expect(reopenProposal("bias", read({ proposedUpdates: wobbly.proposedUpdates }))).toBeNull(); // no repair
    expect(reopenProposal("bias", read({ misconceptions: wobbly.misconceptions }))).toBeNull(); // no proposal
    expect(reopenProposal("weights", wobbly)).toBeNull(); // another node
  });

  it("never proposes a move back when the same read shows the node solidly", () => {
    expect(reopenProposal("bias", { ...wobbly, demonstrated: solid.demonstrated })).toBeNull();
  });

  it("tolerates a read that is still streaming", () => {
    expect(reopenProposal("bias", { proposedUpdates: [{ nodeId: "bias", to: "engaged" }], misconceptions: [undefined] })).toBeNull();
  });
});

describe("followUpResult", () => {
  it("is held up whenever the read shows it solidly", () => {
    expect(followUpResult("bias", solid, false)).toBe("held-up");
    expect(followUpResult("bias", solid, true)).toBe("held-up");
  });

  it("re-opens only when the learner accepts a proposed move back", () => {
    expect(followUpResult("bias", wobbly, true)).toBe("reopened");
  });

  it("comes back later when the learner declines, or the read settles nothing", () => {
    expect(followUpResult("bias", wobbly, false)).toBe("later");
    expect(followUpResult("bias", read(), true)).toBe("later");
  });
});

describe("the next round", () => {
  it("follows a held-up round, with nothing after round 3", () => {
    expect([1, 2, 3].map(nextRound)).toEqual([2, 3, null]);
    expect(nextRound(0)).toBeNull();
  });

  it("brings a declined round back later, spaced like the first time", () => {
    expect([1, 2, 3].map((r) => daysFrom(laterDueAt(r, now)))).toEqual([3, 10, 30]);
    expect(daysFrom(laterDueAt(9, now))).toBe(30);
  });
});

describe("markHeldUp", () => {
  const progress = {
    bias: { state: "demonstrated" as const, evidenceIds: ["e1"], updatedAt: "2026-10-01T00:00:00Z" },
    weights: { state: "engaged" as const, evidenceIds: [], updatedAt: "" },
  };

  it("records the round on a demonstrated node, keeping its state and history", () => {
    const out = markHeldUp(progress, "bias", 2, "e2", "2026-10-20T09:00:00Z");
    expect(out.bias).toEqual({ state: "demonstrated", evidenceIds: ["e1", "e2"], updatedAt: "2026-10-01T00:00:00Z", heldUp: { round: 2, at: "2026-10-20T09:00:00Z" } });
    expect(out.weights).toBe(progress.weights);
  });

  it("leaves anything not demonstrated alone", () => {
    expect(markHeldUp(progress, "weights", 1, "e2", "")).toBe(progress);
    expect(markHeldUp(progress, "missing", 1, "e2", "")).toBe(progress);
  });
});

describe("the decline path", () => {
  const ms = [
    { nodeId: "bias", belief: "b", repair: "r" },
    { nodeId: "weights", belief: "w", repair: "r" },
    { nodeId: null, belief: "n", repair: "r" },
  ];

  it("keeps the node demonstrated with nothing to repair about it", () => {
    expect(repairableMisconceptions(ms, "bias", "later").map((m) => m.belief)).toEqual(["w", "n"]);
    expect(repairableMisconceptions(ms, "bias", "held-up").map((m) => m.belief)).toEqual(["w", "n"]);
  });

  it("turns the node's misconception into a repair when the learner re-opens it", () => {
    expect(repairableMisconceptions(ms, "bias", "reopened")).toEqual(ms);
  });
});

describe("followUpsToRevive", () => {
  it("brings back the re-opened round when the node is shown again", () => {
    const existing = [
      { id: "f1", nodeId: "bias", round: 1, status: "done" },
      { id: "f2", nodeId: "bias", round: 2, status: "reopened" },
      { id: "f3", nodeId: "weights", round: 1, status: "reopened" },
    ];
    expect(followUpsToRevive(["bias"], existing).map((f) => f.id)).toEqual(["f2"]);
    expect(followUpsToRevive([], existing)).toEqual([]);
  });
});

describe("heldUpLine", () => {
  it("speaks in time, never counts", () => {
    for (const r of [1, 2, 3, 5]) {
      const l = heldUpLine(r);
      expect(l).toMatch(/^Held up /);
      expect(l).not.toMatch(/\d|round|streak/i);
    }
  });
});
