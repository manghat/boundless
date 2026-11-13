import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn(async () => new Headers()) }));
const getSession = vi.fn();
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession: (...a: unknown[]) => getSession(...a) } } }));

const { getLearner, requireLearner } = await import("./learner");

const google = { id: "usr_1", name: "Ada Lovelace", email: "ada@example.com", image: null };

beforeEach(() => {
  getSession.mockReset();
  delete process.env.BROADLY_OWNER_EMAILS;
});

describe("getLearner", () => {
  it("is null with no session", async () => {
    getSession.mockResolvedValue(null);
    expect(await getLearner()).toBeNull();
  });

  it("is the signed-in learner, not a guest", async () => {
    getSession.mockResolvedValue({ user: google });
    expect(await getLearner()).toEqual({ id: "usr_1", name: "Ada Lovelace", image: null, email: "ada@example.com", isGuest: false, isOwner: false });
  });

  it("marks an owner by email", async () => {
    process.env.BROADLY_OWNER_EMAILS = "ADA@example.com";
    getSession.mockResolvedValue({ user: google });
    expect((await getLearner())?.isOwner).toBe(true);
  });

  it("marks a guest, who is a learner but never an owner", async () => {
    process.env.BROADLY_OWNER_EMAILS = "ada@example.com";
    getSession.mockResolvedValue({ user: { ...google, isAnonymous: true } });
    expect(await getLearner()).toMatchObject({ id: "usr_1", isGuest: true, isOwner: false });
    await expect(requireLearner()).resolves.toMatchObject({ id: "usr_1" });
  });
});
