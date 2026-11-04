import { describe, expect, it, vi } from "vitest";

const redirect = vi.hoisted(() =>
  vi.fn((to: string) => {
    throw new Error(`redirect:${to}`);
  }),
);
vi.mock("next/navigation", () => ({ redirect }));

const { default: StartPage } = await import("./page");
const { GOAL_FIRST_HREF } = await import("@/components/desk/goal-sentence-href");

describe("the old Start from a goal page", () => {
  it("redirects to Learner Home with the Finish the sentence blank focused", () => {
    expect(() => StartPage()).toThrow(`redirect:${GOAL_FIRST_HREF}`);
    expect(GOAL_FIRST_HREF).toBe("/?goal=1#finish-the-sentence");
  });
});
