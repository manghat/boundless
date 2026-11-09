import { afterEach, describe, expect, it, vi } from "vitest";
import { streamingTutor, useTestTutor } from "@/lib/ai/testing";
import { sampleFacts, sampleUnderstanding } from "@/lib/learning/fixtures";
import type { ResourceUnderstanding } from "@/lib/learning/schemas";

vi.mock("server-only", () => ({}));

vi.mock("@/lib/learner", () => {
  class UnauthorizedError extends Error {}
  return { UnauthorizedError, requireLearner: vi.fn(async () => ({ id: "learner-1" })) };
});

const saved: ResourceUnderstanding[] = [];
const scheduleCommonGroundRebuild = vi.fn();
vi.mock("@/lib/learning/common-ground-schedule", () => ({ scheduleCommonGroundRebuild }));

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
  return {
    LearningError,
    getResource: vi.fn(async () => ({ id: "res-1", status: "pending", understanding: null, url: "https://youtu.be/x", title: "t", author: null, durationSeconds: 1200 })),
    reuseUnderstanding: vi.fn(async () => null),
    markUnderstanding: vi.fn(async () => {}),
    recordAiCall: vi.fn(async () => {}),
    // Stands in for a video's first understanding: the service runs the hook.
    saveUnderstanding: vi.fn(async (_l: string, _r: string, u: ResourceUnderstanding, _m: string, opts?: { onFirstUnderstood?: () => void }) => {
      saved.push(u);
      opts?.onFirstUnderstood?.();
    }),
  };
});

const { POST } = await import("./route");
const service = await import("@/lib/learning/service");

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** What the video model writes: clock-string times, and Facts and chains on every segment. */
const modelAnswer = {
  ...sampleUnderstanding,
  segments: sampleUnderstanding.segments.map((s, i) => ({
    ...s,
    start: clock(s.start),
    end: clock(s.end),
    facts: sampleFacts[i]?.facts ?? [],
    chains: sampleFacts[i]?.chains ?? [],
  })),
};

afterEach(() => {
  vi.clearAllMocks();
  useTestTutor(null);
  saved.length = 0;
});

async function understand() {
  const res = await POST(new Request("http://localhost/api/resources/res-1/understand", { method: "POST" }), {
    params: Promise.resolve({ resourceId: "res-1" }),
  });
  const text = await res.text();
  // The understanding is saved once the shared generation finishes.
  await vi.waitFor(() => expect(saved).toHaveLength(1));
  return text;
}

describe("understanding a new video", () => {
  it("asks the model for Facts and reasoning chains on every segment", async () => {
    const { model } = streamingTutor([JSON.stringify(modelAnswer)]);
    await understand();
    const format = model.doStreamCalls[0]!.responseFormat as { type: "json"; schema: any };
    expect(format.schema.properties.segments.items.required).toEqual(expect.arrayContaining(["facts", "chains"]));
  });

  it("saves each segment's Facts and chains alongside its times in seconds", async () => {
    streamingTutor([JSON.stringify(modelAnswer)]);
    const text = await understand();
    const segment = saved[0]!.segments[4]!;
    expect(segment).toMatchObject({ start: 614, facts: sampleFacts[4]!.facts, chains: sampleFacts[4]!.chains });
    expect(saved[0]!.segments.every((s) => Array.isArray(s.facts) && Array.isArray(s.chains))).toBe(true);
    expect(JSON.parse(text).segments[4].facts).toEqual(sampleFacts[4]!.facts);
  });

  it("schedules one Common Ground rebuild once the video's first understanding is saved", async () => {
    streamingTutor([JSON.stringify(modelAnswer)]);
    await understand();
    expect(scheduleCommonGroundRebuild).toHaveBeenCalledTimes(1);
  });

  it("saves only Facts under the video's own concepts, and only chains whose Facts it kept", async () => {
    const stray = { id: "stray", conceptId: "not-a-concept", statement: "Not one of this video's ideas." };
    const answer = {
      ...modelAnswer,
      segments: modelAnswer.segments.map((s, i) =>
        i === 6 ? { ...s, facts: [...s.facts, stray], chains: [...s.chains, { premises: ["stray"], conclusion: "layer-transition-is-sigma-wa-plus-b" }] } : s,
      ),
    };
    streamingTutor([JSON.stringify(answer)]);
    await understand();
    expect(saved[0]!.segments[6]).toMatchObject({ facts: sampleFacts[6]!.facts, chains: sampleFacts[6]!.chains });
  });
});

describe("a video with a ready understanding is never understood again (#296)", () => {
  async function post() {
    const res = await POST(new Request("http://localhost/api/resources/res-1/understand", { method: "POST" }), {
      params: Promise.resolve({ resourceId: "res-1" }),
    });
    return JSON.parse(await res.text());
  }

  it("returns the learner's ready understanding as it is: no model call, nothing saved or marked", async () => {
    const { model } = streamingTutor([JSON.stringify(modelAnswer)]);
    vi.mocked(service.getResource).mockResolvedValueOnce({ id: "res-1", status: "ready", understanding: sampleUnderstanding } as never);
    expect(await post()).toEqual(sampleUnderstanding);
    expect(model.doStreamCalls).toHaveLength(0);
    expect(service.reuseUnderstanding).not.toHaveBeenCalled();
    expect(service.markUnderstanding).not.toHaveBeenCalled();
    expect(saved).toHaveLength(0);
  });

  it("copies another learner's ready understanding instead of watching the video again", async () => {
    const { model } = streamingTutor([JSON.stringify(modelAnswer)]);
    vi.mocked(service.reuseUnderstanding).mockResolvedValueOnce(sampleUnderstanding);
    expect(await post()).toEqual(sampleUnderstanding);
    expect(model.doStreamCalls).toHaveLength(0);
    expect(service.markUnderstanding).not.toHaveBeenCalled();
    expect(saved).toHaveLength(0);
    expect(scheduleCommonGroundRebuild).not.toHaveBeenCalled();
  });
});
