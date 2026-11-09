import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CommonGroundReview } from "@/lib/learning/common-ground-review";

const notFound = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error("not-found");
  }),
);
const getLearner = vi.hoisted(() => vi.fn());
const saveOwnerVerdict = vi.hoisted(() => vi.fn(async () => ({ concepts: 0, commonIdeas: 0, flagged: 0 })));
const review: CommonGroundReview = {
  flagged: [
    {
      centre: { key: "vidA/gd", label: "Gradient descent", videoTitle: "Intro to optimisation" },
      reasons: ["far from its centre"],
      members: [{ key: "vidB/gd", label: "Gradient Descent", videoTitle: "Training nets", role: "core", closeness: 0.81, tried: 5, passed: 4, flag: "far from its centre", byYou: false }],
      almost: [{ key: "vidC/sd", label: "Steepest descent", videoTitle: "Calculus refresher", closeness: 0.9, verdict: "unsure" }],
      yours: [{ key: "vidD/x", label: "Line search", videoTitle: "Numerical methods", closeness: 0.7, verdict: "different" }],
    },
  ],
  largest: [],
  overrides: [
    {
      a: { key: "vidE/a", label: "Momentum", videoTitle: "Faster training" },
      b: { key: "vidF/b", label: "Heavy ball method", videoTitle: "Optimisation classics" },
      verdict: "different",
      reason: "Close, but not the same idea.",
      at: new Date("2026-11-08T10:00:00Z"),
    },
  ],
};

vi.mock("next/navigation", () => ({ notFound }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/learner", () => ({ getLearner }));
vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("@/lib/ai/common-ground", () => ({ commonGroundOps: () => ({ embeddingModel: "e", judgeModel: "j", promptVersion: "1" }) }));
vi.mock("@/lib/learning/common-ground-review", async (orig) => ({
  ...(await orig<typeof import("@/lib/learning/common-ground-review")>()),
  loadCommonGroundReview: vi.fn(async () => review),
  saveOwnerVerdict,
}));

const { default: CommonGroundPage } = await import("./page");
const { ownerVerdict } = await import("./actions");

const owner = { id: "usr_o", name: "Owner", image: null, email: "o@example.com", isOwner: true };
const form = (fields: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
};

beforeEach(() => {
  getLearner.mockReset();
  saveOwnerVerdict.mockClear();
});

describe("the owner's Common Ground page", () => {
  it("doesn't exist for anyone but the owner", async () => {
    getLearner.mockResolvedValue({ ...owner, isOwner: false });
    await expect(CommonGroundPage()).rejects.toThrow("not-found");
    getLearner.mockResolvedValue(null);
    await expect(CommonGroundPage()).rejects.toThrow("not-found");
  });

  it("shows the owner both sections, each Common Idea under its centre", async () => {
    getLearner.mockResolvedValue(owner);
    const html = renderToString(await CommonGroundPage());
    for (const text of ["Flagged", "Largest 20", "Gradient descent", "Intro to optimisation", "far from its centre", "Training nets", "tried 5, passed 4", "0.81", "Almost", "Steepest descent", "by you"]) {
      expect(html).toContain(text);
    }
    expect(html).toMatch(/Retire/);
    expect(html).toMatch(/Promote/);
  });

  it("lists overrides not shown under a centre, with both concepts, the verdict, reason, date and the opposite button", async () => {
    getLearner.mockResolvedValue(owner);
    const html = renderToString(await CommonGroundPage());
    const section = html.slice(html.indexOf("Your overrides"));
    expect(html).toContain("Your overrides");
    for (const text of ["Momentum", "Faster training", "Heavy ball method", "Optimisation classics", "Retired", "Close, but not the same idea.", "8 Nov 2026", "Promote"]) {
      expect(section).toContain(text);
    }
  });

  it("refuses a save without a reason, and anyone but the owner", async () => {
    getLearner.mockResolvedValue(owner);
    expect(await ownerVerdict(null, form({ aKey: "vidA/gd", bKey: "vidB/gd", verdict: "different", reason: "  " }))).toEqual({ error: "Add a one-line reason first." });
    expect(saveOwnerVerdict).not.toHaveBeenCalled();

    getLearner.mockResolvedValue({ ...owner, isOwner: false });
    await expect(ownerVerdict(null, form({ aKey: "vidA/gd", bKey: "vidB/gd", verdict: "different", reason: "Wrong." }))).rejects.toThrow("not-found");
    expect(saveOwnerVerdict).not.toHaveBeenCalled();
  });

  it("saves the owner's verdict with its reason", async () => {
    getLearner.mockResolvedValue(owner);
    expect(await ownerVerdict(null, form({ aKey: "vidA/gd", bKey: "vidB/gd", verdict: "different", reason: "Wrong match." }))).toEqual({ error: null });
    expect(saveOwnerVerdict).toHaveBeenCalledWith({}, { embeddingModel: "e", judgeModel: "j", promptVersion: "1" }, { aKey: "vidA/gd", bKey: "vidB/gd", verdict: "different", reason: "Wrong match." });
  });
});
