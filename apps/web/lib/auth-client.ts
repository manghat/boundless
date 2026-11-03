"use client";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();

/** Sign in with Google, coming back to `callbackURL` (where the learner is, by default). */
export function signInWithGoogle(callbackURL: string = window.location.pathname) {
  return authClient.signIn.social({ provider: "google", callbackURL });
}
