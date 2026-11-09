import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const scheduled: (() => unknown)[] = [];
const after = vi.fn((fn: () => unknown) => scheduled.push(fn));
vi.mock("next/server", () => ({ after }));
const rebuildLive = vi.fn(async () => null);
vi.mock("./common-ground-trigger", () => ({ rebuildLive }));
vi.mock("@/lib/db", () => ({ db: { name: "db" } }));
vi.mock("@/lib/ai/common-ground", () => ({ commonGroundOps: () => ({ embeddingModel: "mock-embedding" }) }));

const { scheduleCommonGroundRebuild } = await import("./common-ground-schedule");

beforeEach(() => {
  scheduled.length = 0;
  rebuildLive.mockClear();
});

describe("scheduleCommonGroundRebuild", () => {
  it("never runs on the learner's path: the rebuild starts only after the response is sent", async () => {
    scheduleCommonGroundRebuild();
    expect(rebuildLive).not.toHaveBeenCalled();
    expect(scheduled).toHaveLength(1);
    await scheduled[0]!();
    expect(rebuildLive).toHaveBeenCalledWith({ name: "db" }, expect.objectContaining({ embeddingModel: "mock-embedding" }));
  });

  it("only logs a failed rebuild: nothing reaches the learner", async () => {
    rebuildLive.mockRejectedValueOnce(new Error("judge down"));
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    scheduleCommonGroundRebuild();
    await expect(scheduled[0]!()).resolves.toBeUndefined();
    expect(logged).toHaveBeenCalledWith(expect.stringContaining("common-ground"), expect.any(Error));
    logged.mockRestore();
  });

  it("never fails the learner's save, even when the rebuild can't be scheduled", () => {
    after.mockImplementationOnce(() => {
      throw new Error("after() called outside a request scope");
    });
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => scheduleCommonGroundRebuild()).not.toThrow();
    expect(logged).toHaveBeenCalled();
    logged.mockRestore();
  });
});
