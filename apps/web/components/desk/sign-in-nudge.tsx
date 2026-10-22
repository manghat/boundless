"use client";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

/** Guests meet this where Broadly would need to watch a video for them. Signing in links the guest account, so their work comes along. */
export function SignInNudge({ message }: { message: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <div role="status" className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-ui text-ink-soft">
      <p className="min-w-0 flex-1">{message}</p>
      <Button
        size="sm"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await authClient.signIn.social({ provider: "google", callbackURL: window.location.pathname });
        }}
      >
        Sign in with Google
      </Button>
    </div>
  );
}
