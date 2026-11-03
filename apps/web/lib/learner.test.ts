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

  it("is the signed-in learner, with no guest flag", async () => {
    getSession.mockResolvedValue({ user: google });
    expect(await getLearner()).toEqual({ id: "usr_1", name: "Ada Lovelace", image: null, email: "ada@example.com", isOwner: false });
  });

  it("marks an owner by email", async () => {
    process.env.BROADLY_OWNER_EMAILS = "ADA@example.com";
    getSession.mockResolvedValue({ user: google });
    expect((await getLearner())?.isOwner).toBe(true);
  });

  it("reads no guest flag: any session is the signed-in learner (#274)", async () => {
    getSession.mockResolvedValue({ user: { ...google, isAnonymous: true } });
    expect(await getLearner()).toEqual({ id: "usr_1", name: "Ada Lovelace", image: null, email: "ada@example.com", isOwner: false });
    await expect(requireLearner()).resolves.toMatchObject({ id: "usr_1" });
  });
});
