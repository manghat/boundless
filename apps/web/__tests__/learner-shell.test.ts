import { describe, expect, it, vi } from "vitest";
import { ActorType } from "@broadly/domain";

const headersMock = vi.fn();
vi.mock("next/headers", () => ({
  headers: () => headersMock(),
}));
vi.mock("@/lib/auth/context", () => ({
  resolveAuthContext: vi.fn(),
}));

import { resolveAuthContext } from "@/lib/auth/context";
import { resolveLearnerShell } from "@/lib/auth/shell";

describe("resolveLearnerShell", () => {
  it("returns an authenticated shell view-model with email and name", async () => {
    const requestHeaders = new Headers({ cookie: "session=abc" });
    headersMock.mockResolvedValue(requestHeaders);
    vi.mocked(resolveAuthContext).mockResolvedValue({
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

    const shell = await resolveLearnerShell();

    expect(shell).toEqual({
      status: "authenticated",
      email: "ada@example.com",
      name: "Ada",
    });
    // It resolves auth through the AuthContext boundary using request headers,
    // not raw provider details.
    expect(resolveAuthContext).toHaveBeenCalledWith(requestHeaders);
  });

  it("returns an unauthenticated shell when there is no session", async () => {
    headersMock.mockResolvedValue(new Headers());
    vi.mocked(resolveAuthContext).mockResolvedValue({ status: "unauthenticated" });

    const shell = await resolveLearnerShell();

    expect(shell).toEqual({ status: "unauthenticated" });
  });
});
