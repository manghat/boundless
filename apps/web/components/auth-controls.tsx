"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { signIn, signOut } from "@/lib/auth/client";

/**
 * Interactive auth islands. Everything else in the learner shell is
 * server-rendered; only the actual sign-in / sign-out actions need the client.
 */

export function SignInButton() {
  return (
    <Button
      data-testid="sign-in-button"
      onClick={() => signIn.social({ provider: "google", callbackURL: "/" })}
    >
      Sign in with Google
    </Button>
  );
}

export function SignOutButton() {
  return (
    <Button
      data-testid="sign-out-button"
      variant="outline"
      size="sm"
      onClick={() => signOut()}
    >
      Sign out
    </Button>
  );
}
