import { afterEach, describe, expect, it, vi } from "vitest";
import { MockLanguageModelV4 } from "ai/test";
import { generatingTutor, mockEmbedder, useTestTutor } from "@/lib/ai/testing";

vi.mock("server-only", () => ({}));

const { embedIdeas, judgeSameIdeas } = await import("./same-idea");

afterEach(() => useTestTutor(null));

const sigmoid = { id: "con_sig", label: "Sigmoid", definition: "The S-shaped function squashing values into 0 to 1." };
const logistic = { id: "con_log", label: "Logistic function", definition: "An S-curve mapping any real number into zero to one." };
const relu = { id: "con_relu", label: "ReLU", definition: null };

describe("embedIdeas", () => {
  it("embeds each idea's label and neutral definition through the tutor, and reports the tokens for the usage record", async () => {
    const embedder = mockEmbedder((text) => [text.length, 1]);
    useTestTutor(new MockLanguageModelV4(), embedder);
    const result = await embedIdeas([sigmoid, relu]);
    expect(result.embeddings).toHaveLength(2);
    const sent = embedder.doEmbedCalls.flatMap((c) => c.values);
    expect(sent[0]).toContain("Sigmoid");
    expect(sent[0]).toContain("squashing values");
    expect(sent[1]).toContain("ReLU");
    expect(result.model).toBe("mock-embedding");
    expect(result.call).toMatchObject({ model: "mock-embedding", outputTokens: 0, searchQueries: 0 });
    expect(result.call.inputTokens).toBeGreaterThan(0);
  });

  it("makes no call when there is nothing to embed", async () => {
    const embedder = mockEmbedder(() => [1]);
    useTestTutor(new MockLanguageModelV4(), embedder);
    expect((await embedIdeas([])).embeddings).toEqual([]);
    expect(embedder.doEmbedCalls).toHaveLength(0);
  });
});

describe("judgeSameIdeas", () => {
  it("asks the model about each nearest match and returns its same / different / unsure verdict per pair", async () => {
    const { model } = generatingTutor(
      JSON.stringify({
        judgements: [
          { pair: 1, verdict: "same", sameGrain: true },
          { pair: 2, verdict: "different", sameGrain: true },
        ],
      }),
    );
    const result = await judgeSameIdeas([
      { a: logistic, b: sigmoid },
      { a: logistic, b: relu },
    ]);
    expect(result.verdicts).toEqual([
      { aId: "con_log", bId: "con_sig", by: "model", verdict: "same", sameGrain: true },
      { aId: "con_log", bId: "con_relu", by: "model", verdict: "different", sameGrain: true },
    ]);
    const prompt = JSON.stringify(model.doGenerateCalls[0]!.prompt);
    for (const s of ["Sigmoid", "Logistic function", "ReLU"]) expect(prompt).toContain(s);
    expect(result.call).toMatchObject({ inputTokens: 10, outputTokens: 10 });
  });

  it("leans towards keeping duplicates: a pair the model skipped is unsure, and a pair it invented is ignored", async () => {
    generatingTutor(JSON.stringify({ judgements: [{ pair: 7, verdict: "same", sameGrain: true }] }));
    const result = await judgeSameIdeas([{ a: logistic, b: sigmoid }]);
    expect(result.verdicts).toEqual([{ aId: "con_log", bId: "con_sig", by: "model", verdict: "unsure", sameGrain: true }]);
  });

  it("makes no call when there are no pairs", async () => {
    const { model } = generatingTutor("{}");
    expect((await judgeSameIdeas([])).verdicts).toEqual([]);
    expect(model.doGenerateCalls).toHaveLength(0);
  });
});
