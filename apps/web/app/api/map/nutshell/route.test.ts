import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

vi.mock("@/lib/learner", () => {
  class UnauthorizedError extends Error {}
  return { UnauthorizedError, requireLearner: vi.fn(async () => ({ id: "learner-1", isOwner: false })) };
});

const changeNutshell = vi.hoisted(() => vi.fn(async () => {}));
vi.mock("@/lib/learning/map-service", () => ({ changeNutshell }));
vi.mock("@/lib/learning/service", () => {
  class LearningError extends Error {
    constructor(
      message: string,
      readonly status = 400,
    ) {
      super(message);
    }
  }
  return { LearningError };
});

const { POST } = await import("./route");
const { NUTSHELL_MAX_CHARS } = await import("@/lib/learning/nutshell");

const post = (body: unknown) => POST(new Request("http://x/api/map/nutshell", { method: "POST", body: JSON.stringify(body) }));

beforeEach(() => changeNutshell.mockClear());

describe("POST /api/map/nutshell", () => {
  it("saves an edit as written, for the signed-in learner", async () => {
    expect((await post({ action: "edit", conceptId: "c1", text: "  My words.  " })).status).toBe(200);
    expect(changeNutshell).toHaveBeenCalledWith("learner-1", { action: "edit", conceptId: "c1", text: "My words." });
  });

  it("holds the limit on the server, and refuses an empty edit", async () => {
    expect((await post({ action: "edit", conceptId: "c1", text: "x".repeat(NUTSHELL_MAX_CHARS + 1) })).status).toBe(400);
    expect((await post({ action: "edit", conceptId: "c1", text: "   " })).status).toBe(400);
    expect(changeNutshell).not.toHaveBeenCalled();
  });

  it("takes remove and bring back", async () => {
    expect((await post({ action: "remove", conceptId: "c1" })).status).toBe(200);
    expect((await post({ action: "bring-back", conceptId: "c1" })).status).toBe(200);
    expect(changeNutshell).toHaveBeenCalledTimes(2);
  });
});
