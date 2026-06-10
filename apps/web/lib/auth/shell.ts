import { headers } from "next/headers";
import { resolveAuthContext } from "./context.js";

/**
 * Serializable view-model the server-rendered learner shell needs to decide
 * between a sign-in surface and authenticated app chrome. Interactive auth
 * controls (sign in / sign out) stay as client islands; the shell itself only
 * needs to know who is signed in.
 */
export type LearnerShell =
  | { readonly status: "authenticated"; readonly email: string; readonly name: string }
  | { readonly status: "unauthenticated" };

/**
 * Resolve the learner shell from the incoming request through the AuthContext
 * boundary. Better Auth details never leak past resolveAuthContext.
 */
export async function resolveLearnerShell(): Promise<LearnerShell> {
  const requestHeaders = await headers();
  const auth = await resolveAuthContext(requestHeaders);
  if (auth.status === "authenticated") {
    return { status: "authenticated", email: auth.email, name: auth.name };
  }
  return { status: "unauthenticated" };
}
