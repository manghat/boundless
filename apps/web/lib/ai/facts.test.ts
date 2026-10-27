import { afterEach, describe, expect, it, vi } from "vitest";
import { generatingTutor, useTestTutor } from "@/lib/ai/testing";
import { sampleFacts, sampleUnderstanding } from "@/lib/learning/fixtures";

vi.mock("server-only", () => ({}));

const { extractFacts } = await import("./facts");

afterEach(() => useTestTutor(null));

const video = { url: "https://www.youtube.com/watch?v=aircAruvnKk", title: "But what is a neural network?", author: "3Blue1Brown", durationSeconds: 1153 };
const answer = { segments: Object.entries(sampleFacts).map(([index, s]) => ({ index: Number(index), ...s })) };

describe("extractFacts", () => {
  it("watches the video again against its existing segments and returns their Facts and chains by segment", async () => {
    const { model } = generatingTutor(JSON.stringify(answer));
    const result = await extractFacts(video, sampleUnderstanding);
    expect(result.extraction).toEqual(answer);

    const [message] = model.doGenerateCalls[0]!.prompt.filter((m) => m.role === "user");
    const parts = message!.content as { type: string; data?: unknown; text?: string }[];
    expect(parts.some((p) => p.type === "file")).toBe(true);
    const text = parts.filter((p) => p.type === "text").map((p) => p.text).join("\n");
    for (const s of sampleUnderstanding.segments) expect(text).toContain(s.title);
  });

  it("reports the tokens it used, so extraction cost per video can be measured", async () => {
    generatingTutor(JSON.stringify(answer));
    const result = await extractFacts(video, sampleUnderstanding);
    expect(result.call).toMatchObject({ inputTokens: 10, outputTokens: 10, searchQueries: 0 });
    expect(typeof result.call.model).toBe("string");
  });
});
