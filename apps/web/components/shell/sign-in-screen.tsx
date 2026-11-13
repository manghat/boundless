"use client";
import { useState } from "react";
import { signInWithGoogle } from "@/lib/auth-client";
import { BroadlyMark } from "@/components/ui/brand";
import { Button } from "@/components/ui/button";
import { GoogleG } from "@/components/ui/google-g";

/**
 * Not signed in: every learner signs in with Google (no guest mode), then
 * comes back to the page they asked for.
 */
export function SignInScreen() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = async () => {
    setBusy(true);
    setError(null);
    const res = await signInWithGoogle().catch(() => null);
    if (!res || res.error) {
      setBusy(false);
      setError(res?.error?.message ?? "Couldn't reach Google just now. Try again in a moment.");
    }
  };

  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <div className="flex max-w-md flex-col items-center gap-5 text-center">
        <BroadlyMark className="size-12" />
        <h1 className="display text-display-lg font-medium">
          Learn from what you <span className="display-italic text-living">already watch.</span>
        </h1>
        <p className="text-body leading-relaxed text-ink-soft">
          Paste a video you’re learning from. Broadly watches it with you in mind, says honestly which parts are worth your time, and draws a
          living map of what you’ll be able to do.
        </p>
        <Button size="lg" disabled={busy} onClick={signIn}>
          <GoogleG /> {busy ? "Opening Google…" : "Sign in with Google"}
        </Button>
        <a href="/" className="text-small text-ink-soft underline decoration-rule underline-offset-2 hover:text-ink">
          Or try it first, no account needed
        </a>
        {error && (
          <p role="alert" className="text-small text-ink">
            {error}
          </p>
        )}
      </div>
    </main>
  );
}
