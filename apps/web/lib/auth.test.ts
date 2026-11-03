import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({ db: {}, user: {}, session: {}, account: {}, verification: {} }));
vi.mock("better-auth/adapters/drizzle", () => ({ drizzleAdapter: () => () => ({}) }));

const { auth } = await import("./auth");

describe("auth", () => {
  it("has no guest (anonymous) sign-in: every learner signs in with Google", () => {
    const ids = (auth.options.plugins ?? []).map((p) => p.id);
    expect(ids).not.toContain("anonymous");
    expect(Object.keys(auth.options.socialProviders ?? {})).toEqual(["google"]);
  });
});
