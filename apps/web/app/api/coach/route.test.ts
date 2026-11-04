import { afterEach, describe, expect, it, vi } from "vitest";
import { streamingTutor, useTestTutor } from "@/lib/ai/testing";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/learning/learner-context-service", () => ({ loadLearnerContext: async () => null, placeAdditions: async (_learner: string, _session: unknown, steps: unknown) => steps, withdrawAdditions: async () => {} }));

vi.mock("@/lib/learner", () => {
  class UnauthorizedError extends Error {}
  return { UnauthorizedError, requireLearner: vi.fn(async () => ({ id: "learner-1" })) };
});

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
  return { LearningError, spendAiBudget: vi.fn(async () => meter) };
});

const meter = vi.hoisted(() => vi.fn(async () => {}));

vi.mock("./context", () => ({
  loadChallengeContext: vi.fn(async () => ({
    outcome: { id: "out-1", label: "Explain how a neuron fires" },
    attachment: null,
    resource: null,
    challenge: {
      id: "c1",
      kind: "explain-back",
      title: "Say what a neuron does",
      prompt: "In your own words, what does a neuron do with its inputs?",
      payoff: "You can explain activations.",
      nodeIds: ["n1"],
      rubric: [],
    },
    nodes: [{ id: "n1", label: "Activations", description: "What a neuron passes on." }],
    guidance: null,
  })),
}));

const { POST } = await import("./route");

const turn = (text: string) =>
  new Request("http://localhost/api/coach", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      outcomeId: "out-1",
      challengeId: "c1",
      messages: [{ id: "m1", role: "user", parts: [{ type: "text", text }] }],
    }),
  });

afterEach(() => useTestTutor(null));

describe("POST /api/coach", () => {
  it("streams the coach's reply to the learner's turn", async () => {
    const { model } = streamingTutor(["Nice start. ", "What happens to the sum next?"]);

    const res = await POST(turn("It adds up its inputs"));

    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).toContain("Nice start. ");
    expect(body).toContain("What happens to the sum next?");

    const call = model.doStreamCalls[0]!;
    const prompt = JSON.stringify(call.prompt);
    expect(prompt).toContain("what does a neuron do with its inputs?");
    expect(prompt).toContain("It adds up its inputs");
  });

  it("records what the coach's model call used on the turn's usage row", async () => {
    const { model } = streamingTutor(["Go on."]);

    await (await POST(turn("It adds up its inputs"))).text();

    await vi.waitFor(() =>
      expect(meter).toHaveBeenCalledWith({
        model: model.modelId,
        inputTokens: 10,
        cachedInputTokens: 0,
        outputTokens: 10,
        searchQueries: 0,
        latencyMs: expect.any(Number),
      }),
    );
  });

  it("refuses a turn that doesn't end with the learner, without calling the model", async () => {
    const { model } = streamingTutor(["unused"]);

    const res = await POST(
      new Request("http://localhost/api/coach", {
        method: "POST",
        body: JSON.stringify({ outcomeId: "out-1", challengeId: "c1", messages: [] }),
      }),
    );

    expect(res.status).toBe(400);
    expect(model.doStreamCalls).toHaveLength(0);
  });
});
