import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

vi.mock("@/lib/learner", () => {
  class UnauthorizedError extends Error {}
  return { UnauthorizedError, requireLearner: vi.fn(async () => ({ id: "learner-1", isOwner: false })) };
});

const recorded = vi.hoisted(() => vi.fn(async () => {}));
vi.mock("@/lib/learning/service", () => {
  class LearningError extends Error {
    constructor(
      message: string,
      readonly status = 400,
      readonly reason?: string,
    ) {
      super(message);
    }
  }
  return { LearningError, recordAiCall: recorded };
});

const { structuredTutor, useTestTutor } = await import("@/lib/ai/testing");
const { POST } = await import("./route");

afterEach(() => useTestTutor(null));

const post = (body: unknown) => POST(new Request("http://x/api/articulation/alternatives", { method: "POST", body: JSON.stringify(body) }));

const kept = {
  slot: "shownBy",
  words: "learn React",
  capability: "Explain when a React component re-renders",
  shownBy: null,
  purpose: { option: "for-work" },
  kind: "understand",
  current: "explaining to a teammate when a component re-renders",
};

describe("POST /api/articulation/alternatives: one-slot alternatives after Not quite", () => {
  it("asks for one slot's alternatives with the kept parts fixed, recorded as unmetered articulate usage", async () => {
    const alternatives = ["sketching the render cycle on a whiteboard", "answering a teammate's question about re-renders"];
    const { calls } = structuredTutor({ "statement-alternatives": () => ({ alternatives }) });
    const res = await post(kept);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ alternatives });
    expect(calls.map((c) => c.name)).toEqual(["statement-alternatives"]);
    expect(JSON.stringify(calls[0]!.prompt)).toContain(kept.capability);
    expect(recorded).toHaveBeenCalledWith("learner-1", "articulate", expect.objectContaining({ name: "statement-alternatives" }));
  });

  it("never asks the model to draft a purpose", async () => {
    const { calls } = structuredTutor({});
    const res = await post({ ...kept, slot: "purpose" });
    expect(res.status).toBe(400);
    expect(calls).toHaveLength(0);
  });
});
