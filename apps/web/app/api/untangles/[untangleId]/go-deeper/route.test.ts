import { beforeEach, describe, expect, it, vi } from "vitest";
import { startUntangle } from "@/lib/learning/untangle";
import type { ResourceCandidate } from "@/lib/learning/schemas";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/learner", () => {
  class UnauthorizedError extends Error {}
  return { UnauthorizedError, requireLearner: vi.fn(async () => ({ id: "learner-1", isOwner: false })) };
});

const svc = vi.hoisted(() => ({
  attachCandidate: vi.fn(async () => ({ id: "att_1" })),
  getGoDeeperCandidate: vi.fn(async () => null as unknown),
  getOutcome: vi.fn(async () => ({ id: "out_1", label: "Explain attention", calibration: {} })),
  goDeeperTarget: (u: string, k: string) => `route:${u}:${k}`,
  spendAiBudget: vi.fn(async () => vi.fn()),
  storeGoDeeperCandidate: vi.fn(async () => {}),
  getUntangle: vi.fn(),
  checkVideo: vi.fn(),
  fetchYouTubeMeta: vi.fn(),
}));

vi.mock("@/lib/learning/service", () => {
  class LearningError extends Error {
    constructor(
      message: string,
      readonly status = 400,
    ) {
      super(message);
    }
  }
  return { LearningError, ...svc };
});
vi.mock("@/lib/learning/untangle-service", () => ({ getUntangle: svc.getUntangle }));
vi.mock("@/lib/ai/find", () => ({ checkVideo: svc.checkVideo }));
vi.mock("@/lib/ai/tutor", () => ({ tutor: () => ({ modelId: () => "model" }) }));
vi.mock("@/lib/learning/outcome-statement", () => ({ outcomeStatement: (o: unknown) => o }));
vi.mock("@/lib/learning/youtube", async (original) => ({ ...(await original<typeof import("@/lib/learning/youtube")>()), fetchYouTubeMeta: svc.fetchYouTubeMeta }));

const { POST } = await import("./route");

const VIDEO = { url: "https://www.youtube.com/watch?v=abcdefghijk", title: "Moves, shown" };
const fact = { slug: "f", statement: "s", premises: [], hunch: "h" };
const stop = (goDeeper: { url: string; title: string } | null) => ({ key: "moves", label: "Moves", definition: "What a move does.", why: "w", role: "core" as const, facts: [fact], goDeeper });
const untangle = (goDeeper: { url: string; title: string } | null = VIDEO) => ({ state: { ...startUntangle({ id: "unt_1", outcomeId: "out_1", outcomeLabel: "Solve it", held: {}, known: [] }), routes: [{ version: 1, stops: [stop(goDeeper)] }] } });
const check = { verdict: "closes", start: 30, end: 120, headline: "Shows it.", provenance: "p", pace: "settled", freshnessNote: null, confidence: "confident" };
const meta = { title: "Moves, shown", author: null, thumbnailUrl: "x", durationSeconds: 600, publishedAt: null };

const call = (body: unknown = { stopKey: "moves" }) =>
  POST(new Request("http://localhost/api/untangles/unt_1/go-deeper", { method: "POST", body: JSON.stringify(body) }), { params: Promise.resolve({ untangleId: "unt_1" }) });

beforeEach(() => {
  vi.clearAllMocks();
  svc.getGoDeeperCandidate.mockResolvedValue(null);
  svc.getUntangle.mockResolvedValue(untangle());
  svc.fetchYouTubeMeta.mockResolvedValue(meta);
  svc.checkVideo.mockResolvedValue(check);
});

describe("POST /api/untangles/:id/go-deeper", () => {
  it("runs the candidate check, metered as a find, stores a route candidate with the stop as its focus, and attaches it", async () => {
    const res = await call();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ added: true, attachment: { id: "att_1" } });
    expect(svc.spendAiBudget).toHaveBeenCalledWith(expect.objectContaining({ id: "learner-1" }), "find");
    expect(svc.checkVideo).toHaveBeenCalledTimes(1);
    expect(svc.storeGoDeeperCandidate).toHaveBeenCalledWith("out_1", "route:unt_1:moves", expect.objectContaining({ verdict: "closes", routeFocus: { title: "Moves", closureTarget: "What a move does.", nodeId: "moves" } }), "model");
    expect(svc.attachCandidate).toHaveBeenCalledTimes(1);
  });

  it("says so when the check turns it down, and leaves the adding to the learner", async () => {
    svc.checkVideo.mockResolvedValue({ ...check, verdict: "no", headline: "It misses this." });
    const res = await call();
    expect(await res.json()).toEqual({ added: false, candidateId: expect.any(String), headline: "It misses this.", checked: true });
    expect(svc.storeGoDeeperCandidate).toHaveBeenCalledTimes(1);
    expect(svc.attachCandidate).not.toHaveBeenCalled();
  });

  it("never checks a video again on a second tap", async () => {
    svc.getGoDeeperCandidate.mockResolvedValue({ status: "offered", candidate: { id: "cand_1", verdict: "no", headline: "No." } as ResourceCandidate });
    expect(await (await call()).json()).toEqual({ added: false, candidateId: "cand_1", headline: "No.", checked: true });
    expect(svc.spendAiBudget).not.toHaveBeenCalled();
    expect(svc.checkVideo).not.toHaveBeenCalled();
  });

  it("doesn't spend a check on a video too long to check", async () => {
    svc.fetchYouTubeMeta.mockResolvedValue({ ...meta, durationSeconds: 4 * 60 * 60 });
    expect(await (await call()).json()).toMatchObject({ added: false, headline: "I couldn't check this video.", checked: false });
    expect(svc.spendAiBudget).not.toHaveBeenCalled();
  });

  it("turns down a stop with no video, and one that's gone", async () => {
    svc.getUntangle.mockResolvedValue(untangle({ url: "https://example.org/a", title: "A" }));
    expect((await call()).status).toBe(404);
    svc.getUntangle.mockResolvedValue(untangle());
    expect((await call({ stopKey: "other" })).status).toBe(404);
    svc.fetchYouTubeMeta.mockResolvedValue(null);
    expect((await call()).status).toBe(404);
  });
});
