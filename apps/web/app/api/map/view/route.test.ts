import { describe, expect, it, vi } from "vitest";
import { DEFAULT_MAP_VIEW } from "@/lib/learning/map-view";

vi.mock("server-only", () => ({}));

vi.mock("@/lib/learner", () => {
  class UnauthorizedError extends Error {}
  return { UnauthorizedError, requireLearner: vi.fn(async () => ({ id: "learner-1", isGuest: true })) };
});

const saved = vi.hoisted(() => vi.fn(async (_learnerId: string, view: unknown) => view));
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
  return { LearningError };
});
vi.mock("@/lib/learning/map-service", () => ({ saveMapView: saved }));

const { PUT } = await import("./route");

const put = (body: unknown) => PUT(new Request("http://x/api/map/view", { method: "PUT", body: JSON.stringify(body) }));

describe("PUT /api/map/view: remembering how the learner looks at their whole map", () => {
  it("saves the lens and drawer for this learner, guests included", async () => {
    const view = { lens: "petals", settings: { ...DEFAULT_MAP_VIEW.settings, sizeByFacts: true } };
    const res = await put(view);
    expect(res.status).toBe(200);
    expect(saved).toHaveBeenLastCalledWith("learner-1", view);
    expect(await res.json()).toEqual(view);
  });

  it("stores the defaults for anything it doesn't recognise rather than failing", async () => {
    await put({ lens: "kaleidoscope", settings: { depth: 9 } });
    expect(saved).toHaveBeenLastCalledWith("learner-1", DEFAULT_MAP_VIEW);
  });
});
