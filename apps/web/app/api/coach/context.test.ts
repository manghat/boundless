import { describe, expect, it, vi } from "vitest";
import type { Challenge, OutcomePlan } from "@/lib/learning/schemas";

vi.mock("server-only", () => ({}));

const challenge = (id: string): Challenge => ({ id, kind: "explain-back", title: "t", prompt: "p", payoff: "y", nodeIds: [], rubric: [] });
const att = (id: string, challengeIds: string[]) => ({
  id,
  resource: {
    id: `res-${id}`,
    title: `Resource ${id}`,
    understanding: { segments: [{ start: 30, end: 90, conceptIds: id === "a2" ? ["n1"] : [] }] },
  },
  plan: { challenges: challengeIds.map(challenge), segments: [{ index: 0, fit: "core" }], map: { nodes: [], edges: [] } } as unknown as OutcomePlan,
});
const outcome = { id: "out-1", mapNodes: [{ id: "n1", label: "Activations", description: "What a neuron passes on." }] };
const followUpRow = (id: string, outcomeId: string, generated: boolean) => ({
  id,
  outcomeId,
  nodeId: "n1",
  round: 1,
  challenge: generated ? { ...challenge(id), kind: "apply" as const, nodeIds: ["n1"] } : null,
});
const repairRow = (id: string, outcomeId: string, nodeId: string | null) => ({ id, outcomeId, nodeId, belief: "Activations are the weights", activity: "a" });

vi.mock("@/lib/learning/service", () => {
  class LearningError extends Error {
    constructor(
      message: string,
      readonly status = 400,
    ) {
      super(message);
    }
  }
  return {
    LearningError,
    getAttachment: vi.fn(async (_l: string, attachmentId: string) => {
      const a = att(attachmentId, ["c-direct"]);
      const { resource, ...attachment } = a;
      return { attachment, resource, outcome };
    }),
    getOutcomeWorkspace: vi.fn(async () => ({ outcome, attachments: [att("a1", ["c1"]), att("a2", ["c2"])] })),
    getRepair: vi.fn(async (_l: string, repairId: string) => {
      const rows: Record<string, ReturnType<typeof repairRow>> = {
        rep_node: repairRow("rep_node", "out-1", "n1"),
        rep_free: repairRow("rep_free", "out-1", null),
        rep_other: repairRow("rep_other", "out-2", "n1"),
      };
      if (!rows[repairId]) throw new LearningError("We couldn't find that repair.", 404);
      return { repair: rows[repairId], outcome };
    }),
    getFollowUp: vi.fn(async (_l: string, followUpId: string) => {
      const rows: Record<string, ReturnType<typeof followUpRow>> = {
        fup_ready: followUpRow("fup_ready", "out-1", true),
        fup_blank: followUpRow("fup_blank", "out-1", false),
        fup_other: followUpRow("fup_other", "out-2", true),
      };
      if (!rows[followUpId]) throw new LearningError("We couldn't find that follow-up.", 404);
      return { followUp: rows[followUpId], outcome };
    }),
  };
});

const { findPlanChallenge, loadChallengeContext } = await import("./context");

describe("findPlanChallenge", () => {
  it("returns the first attachment offering the challenge, split from its resource", () => {
    const found = findPlanChallenge([att("a1", ["c1"]), att("a2", ["c2"])] as never, "c2");
    expect(found?.attachment.id).toBe("a2");
    expect(found?.resource.id).toBe("res-a2");
    expect(found?.challenge.id).toBe("c2");
    expect(found?.attachment).not.toHaveProperty("resource");
  });

  it("returns null when no plan offers it", () => {
    expect(findPlanChallenge([att("a1", ["c1"])] as never, "nope")).toBeNull();
  });
});

describe("loadChallengeContext", () => {
  it("defaults to the plan source and searches the outcome's plans", async () => {
    const ctx = await loadChallengeContext("l1", { outcomeId: "out-1", challengeId: "c2" });
    expect(ctx.attachment?.id).toBe("a2");
    expect(ctx.challenge.id).toBe("c2");
    expect(ctx.nodes).toEqual(outcome.mapNodes);
  });

  it("loads a plan challenge from a named attachment", async () => {
    const ctx = await loadChallengeContext("l1", { outcomeId: "out-1", attachmentId: "a9", challengeId: "c-direct", source: "plan" });
    expect(ctx.attachment?.id).toBe("a9");
  });

  it("rejects an attachment from another outcome", async () => {
    await expect(loadChallengeContext("l1", { outcomeId: "out-2", attachmentId: "a9", challengeId: "c-direct" })).rejects.toMatchObject({ status: 404 });
  });

  it("is an honest not-found for unknown ids", async () => {
    await expect(loadChallengeContext("l1", { outcomeId: "out-1", challengeId: "missing" })).rejects.toMatchObject({ status: 404 });
  });
});

describe("loadChallengeContext: follow-ups", () => {
  it("runs the stored transfer challenge with no resource, and private guidance about the node", async () => {
    const ctx = await loadChallengeContext("l1", { outcomeId: "out-1", challengeId: "fup_ready", source: "follow-up" });
    expect(ctx.challenge).toMatchObject({ id: "fup_ready", kind: "apply", nodeIds: ["n1"] });
    expect(ctx.attachment).toBeNull();
    expect(ctx.resource).toBeNull();
    expect(ctx.guidance).toContain("Activations");
  });

  it("is not-found before its challenge is generated, for another outcome's, or an unknown one", async () => {
    for (const challengeId of ["fup_blank", "fup_other", "fup_missing", "c1"]) {
      await expect(loadChallengeContext("l1", { outcomeId: "out-1", challengeId, source: "follow-up" })).rejects.toMatchObject({ status: 404 });
    }
  });
});

describe("loadChallengeContext: repair re-checks", () => {
  it("builds the re-check from the repair, with the attachment that best teaches its node", async () => {
    const ctx = await loadChallengeContext("l1", { outcomeId: "out-1", challengeId: "rep_node", source: "repair" });
    expect(ctx.challenge).toMatchObject({ id: "rep_node", kind: "explain-back", nodeIds: ["n1"] });
    expect(ctx.challenge.title).toContain("Activations");
    expect(ctx.attachment?.id).toBe("a2");
    expect(ctx.attachment).not.toHaveProperty("resource");
    expect(ctx.resource?.id).toBe("res-a2");
    expect(ctx.guidance).toContain("Activations are the weights");
  });

  it("keeps the belief out of everything the learner sees", async () => {
    const ctx = await loadChallengeContext("l1", { outcomeId: "out-1", challengeId: "rep_node", source: "repair" });
    const { title, prompt, payoff, rubric } = ctx.challenge;
    expect([title, prompt, payoff, ...rubric].join(" ")).not.toContain("Activations are the weights");
  });

  it("runs without a resource when nothing attached teaches the idea", async () => {
    const ctx = await loadChallengeContext("l1", { outcomeId: "out-1", challengeId: "rep_free", source: "repair" });
    expect(ctx.attachment).toBeNull();
    expect(ctx.resource).toBeNull();
    expect(ctx.challenge.nodeIds).toEqual([]);
  });

  it("is not-found for another outcome's repair or an unknown one", async () => {
    await expect(loadChallengeContext("l1", { outcomeId: "out-1", challengeId: "rep_other", source: "repair" })).rejects.toMatchObject({ status: 404 });
    await expect(loadChallengeContext("l1", { outcomeId: "out-1", challengeId: "rep_missing", source: "repair" })).rejects.toMatchObject({ status: 404 });
  });
});
