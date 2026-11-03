import "server-only";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { isOwnerEmail } from "@/lib/learning/allowance";

export type Learner = { id: string; name: string; image: string | null; email: string; isOwner: boolean };

/**
 * The signed-in learner, or null. Every learner signs in with Google; a
 * session left over from guest mode counts as signed out.
 */
export async function getLearner(): Promise<Learner | null> {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s || (s.user as { isAnonymous?: boolean | null }).isAnonymous) return null;
  return {
    id: s.user.id,
    name: s.user.name,
    image: s.user.image ?? null,
    email: s.user.email,
    isOwner: isOwnerEmail(s.user.email, process.env.BROADLY_OWNER_EMAILS),
  };
}

export class UnauthorizedError extends Error {}

/** For route handlers: the learner, or a 401 response is thrown upstream. */
export async function requireLearner(): Promise<Learner> {
  const learner = await getLearner();
  if (!learner) throw new UnauthorizedError("Not signed in");
  return learner;
}
