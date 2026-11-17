import "server-only";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { isOwnerEmail } from "@/lib/learning/allowance";

export type Learner = { id: string; name: string; image: string | null; email: string; isGuest: boolean; isOwner: boolean };

/** The learner (a guest trying Broadly, or signed in with Google), or null for a visitor with no session yet. */
export async function getLearner(): Promise<Learner | null> {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return null;
  const isGuest = Boolean((s.user as { isAnonymous?: boolean | null }).isAnonymous);
  return {
    id: s.user.id,
    name: s.user.name,
    image: s.user.image ?? null,
    email: s.user.email,
    isGuest,
    isOwner: !isGuest && isOwnerEmail(s.user.email, process.env.BROADLY_OWNER_EMAILS),
  };
}

export class UnauthorizedError extends Error {}

/** For route handlers: the learner, or a 401 response is thrown upstream. */
export async function requireLearner(): Promise<Learner> {
  const learner = await getLearner();
  if (!learner) throw new UnauthorizedError("Not signed in");
  return learner;
}
