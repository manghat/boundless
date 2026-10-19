import "server-only";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export type Learner = { id: string; name: string; image: string | null; isGuest: boolean };

/** The signed-in learner (guest or Google), or null. */
export async function getLearner(): Promise<Learner | null> {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return null;
  return {
    id: s.user.id,
    name: s.user.name,
    image: s.user.image ?? null,
    isGuest: Boolean((s.user as { isAnonymous?: boolean | null }).isAnonymous),
  };
}

export class UnauthorizedError extends Error {}

/** For route handlers: the learner, or a 401 response is thrown upstream. */
export async function requireLearner(): Promise<Learner> {
  const learner = await getLearner();
  if (!learner) throw new UnauthorizedError("Not signed in");
  return learner;
}
