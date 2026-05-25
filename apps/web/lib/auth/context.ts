import { ActorType, type AuthContext } from "@broadly/domain";
import { auth } from "./server.js";

export type ResolvedAuthContext =
  | { readonly status: "authenticated"; readonly ctx: AuthContext; readonly email: string; readonly name: string }
  | { readonly status: "unauthenticated" };

/**
 * Convert a Better Auth session into the AuthContext that the rest of
 * the product code consumes. Outside of this file, Better Auth types
 * must not be imported by workflows, projections, AI tasks, or UI.
 */
export async function resolveAuthContext(headers: Headers): Promise<ResolvedAuthContext> {
  const session = await auth.api.getSession({ headers });
  if (!session) return { status: "unauthenticated" };

  const user = session.user as {
    id: string;
    email: string;
    name: string;
    workspaceId?: string | null;
    learnerId?: string | null;
  };
  const sessionId = (session.session as { id: string }).id;

  if (!user.workspaceId || !user.learnerId) {
    // First-login race: workspaceId/learnerId should always be set by the
    // databaseHooks before-create hook. If we ever land here, surface it.
    return { status: "unauthenticated" };
  }

  return {
    status: "authenticated",
    email: user.email,
    name: user.name,
    ctx: {
      learnerId: user.learnerId,
      workspaceId: user.workspaceId,
      sessionId,
      actorType: ActorType.Learner,
    },
  };
}
