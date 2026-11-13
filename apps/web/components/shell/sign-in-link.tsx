"use client";
import { useState } from "react";
import { signInWithGoogle } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { GoogleG } from "@/components/ui/google-g";

/**
 * Sign in with Google, back to where the learner is. For a guest, signing in
 * links the guest account, so everything they made comes along.
 */
export function SignInLink({ label = "Sign in", variant = "ghost" }: { label?: string; variant?: "ghost" | "secondary" | "primary" }) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      size="sm"
      variant={variant}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        const res = await signInWithGoogle(window.location.pathname).catch(() => null);
        if (!res || res.error) setBusy(false);
      }}
    >
      <GoogleG /> {busy ? "Opening Google…" : label}
    </Button>
  );
}
