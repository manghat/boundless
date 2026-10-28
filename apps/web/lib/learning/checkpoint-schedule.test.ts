import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const scheduled: (() => unknown)[] = [];
vi.mock("next/server", () => ({ after: (fn: () => unknown) => scheduled.push(fn) }));
const runCheckpoint = vi.fn(async () => ({ ran: true }));
vi.mock("./checkpoint", () => ({ runCheckpoint }));
vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("./service", () => ({ recordAiCall: vi.fn() }));
vi.mock("@/lib/ai/same-idea", () => ({ embedIdeas: vi.fn(), judgeSameIdeas: vi.fn() }));
vi.mock("@/lib/ai/tutor", () => ({ tutor: () => ({ embeddingId: "mock-embedding" }) }));

const { scheduleCheckpoint } = await import("./checkpoint-schedule");

beforeEach(() => {
  scheduled.length = 0;
  runCheckpoint.mockClear();
});

describe("scheduleCheckpoint", () => {
  it("never runs on the learner's path: the batch starts only after the response is sent", async () => {
    scheduleCheckpoint("usr_1");
    expect(runCheckpoint).not.toHaveBeenCalled();
    expect(scheduled).toHaveLength(1);
    await scheduled[0]!();
    expect(runCheckpoint).toHaveBeenCalledWith({}, "usr_1", expect.objectContaining({ embeddingModel: "mock-embedding" }));
  });

  it("swallows a failed batch: its provisional ideas wait for the next checkpoint", async () => {
    runCheckpoint.mockRejectedValueOnce(new Error("model down"));
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    scheduleCheckpoint("usr_1");
    await expect(scheduled[0]!()).resolves.toBeUndefined();
    quiet.mockRestore();
  });
});
