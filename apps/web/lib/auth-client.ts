"use client";
import { createAuthClient } from "better-auth/react";
import { anonymousClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({ plugins: [anonymousClient()] });

/** "Keep my maps": a guest signs in with Google, linking their guest account so their work comes along, and comes back to `callbackURL` (where they are, by default). */
export function keepMyMaps(callbackURL: string = window.location.pathname) {
  return authClient.signIn.social({ provider: "google", callbackURL });
}
