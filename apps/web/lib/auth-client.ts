"use client";
import { createAuthClient } from "better-auth/react";
import { anonymousClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({ plugins: [anonymousClient()] });

/** Sign in with Google, coming back to `callbackURL` (where the learner is, by default). */
export function signInWithGoogle(callbackURL: string = window.location.pathname) {
  return authClient.signIn.social({ provider: "google", callbackURL });
}

/**
 * Try Broadly as a guest: a real, learner-scoped session with no account.
 * Resolves once the session cookie is set. Signing in later keeps their work.
 */
export async function startAsGuest(): Promise<boolean> {
  const res = await authClient.signIn.anonymous().catch(() => null);
  return Boolean(res && !res.error);
}
