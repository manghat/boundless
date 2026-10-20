import { describe, expect, it, vi } from "vitest";
import type { Challenge, OutcomePlan } from "@/lib/learning/schemas";

vi.mock("server-only", () => ({}));

const challenge = (id: string): Challenge => ({ id, kind: "explain-back", title: "t", prompt: "p", payoff: "y", nodeIds: [], rubric: [] });
const att = (id: string, challengeIds: string[]) => ({
  id,
  resource: { id: `res-${id}`, title: `Resource ${id}` },
  plan: { challenges: challengeIds.map(challenge) } as unknown as OutcomePlan,
});
const outcome = { id: "out-1", mapNodes: [{ id: "n1" }] };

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

  it("is not-found for sources whose storage hasn't landed", async () => {
    await expect(loadChallengeContext("l1", { outcomeId: "out-1", challengeId: "c1", source: "follow-up" })).rejects.toMatchObject({ status: 404 });
    await expect(loadChallengeContext("l1", { outcomeId: "out-1", challengeId: "c1", source: "repair" })).rejects.toMatchObject({ status: 404 });
  });
});
