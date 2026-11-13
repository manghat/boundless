import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({ db: {}, user: {}, session: {}, account: {}, verification: {} }));
vi.mock("better-auth/adapters/drizzle", () => ({ drizzleAdapter: () => () => ({}) }));
vi.mock("@/lib/learning/reparent", () => ({ reparentGuest: vi.fn() }));

const { auth } = await import("./auth");

describe("auth", () => {
  it("lets a visitor try Broadly as a guest, and signs in with Google only", () => {
    const ids = (auth.options.plugins ?? []).map((p) => p.id);
    expect(ids).toContain("anonymous");
    expect(Object.keys(auth.options.socialProviders ?? {})).toEqual(["google"]);
  });
});
