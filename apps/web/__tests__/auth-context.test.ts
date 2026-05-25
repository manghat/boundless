import { describe, expect, it, vi } from "vitest";
import { ActorType } from "@broadly/domain";

vi.mock("@/lib/auth/server", () => ({
  auth: {
    api: {
      getSession: vi.fn(),
    },
  },
  assignBroadlyIds: (email: string) => ({
    workspaceId: `ws_${email.replace(/[^a-z0-9]+/g, "_")}`,
    learnerId: `lr_${email.replace(/[^a-z0-9]+/g, "_")}`,
  }),
}));

import { auth } from "@/lib/auth/server";
import { resolveAuthContext } from "@/lib/auth/context";

describe("resolveAuthContext", () => {
  it("returns unauthenticated when there is no session", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null);
    const result = await resolveAuthContext(new Headers());
    expect(result).toEqual({ status: "unauthenticated" });
  });

  it("maps an active session into a workspace-scoped AuthContext", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: {
        id: "u_1",
        email: "ada@example.com",
        name: "Ada",
        workspaceId: "ws_ada",
        learnerId: "lr_ada",
      },
      session: { id: "sess_1" },
    } as never);

    const result = await resolveAuthContext(new Headers());
    expect(result).toEqual({
      status: "authenticated",
      email: "ada@example.com",
      name: "Ada",
      ctx: {
        learnerId: "lr_ada",
        workspaceId: "ws_ada",
        sessionId: "sess_1",
        actorType: ActorType.Learner,
      },
    });
  });

  it("treats a session without Broadly ids as unauthenticated (fail closed)", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "u_1", email: "ada@example.com", name: "Ada" },
      session: { id: "sess_1" },
    } as never);

    const result = await resolveAuthContext(new Headers());
    expect(result.status).toBe("unauthenticated");
  });
});
