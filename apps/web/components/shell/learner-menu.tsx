"use client";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import type { Learner } from "@/lib/learner";
import { Button } from "@/components/ui/button";

export function LearnerMenu({ learner }: { learner: Learner }) {
  const [busy, setBusy] = useState(false);
  if (learner.isGuest) {
    return (
      <Button
        variant="secondary"
        size="sm"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await authClient.signIn.social({ provider: "google", callbackURL: window.location.pathname });
        }}
        title="Sign in with Google to keep your maps on any device"
      >
        <GoogleG /> <span className="max-sm:sr-only">Keep my maps</span>
      </Button>
    );
  }
  return (
    <div className="flex items-center gap-2">
      {learner.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={learner.image} alt="" className="size-7 rounded-full ring-1 ring-rule" referrerPolicy="no-referrer" />
      ) : (
        <span className="grid size-7 place-items-center rounded-full bg-living-wash text-small font-medium text-living">
          {learner.name.slice(0, 1)}
        </span>
      )}
      <button
        type="button"
        aria-label="Sign out"
        className="grid size-7 place-items-center rounded-full text-ink-faint hover:bg-paper-sunk hover:text-ink"
        onClick={async () => {
          await authClient.signOut();
          window.location.href = "/";
        }}
      >
        <LogOut className="size-3.5" />
      </button>
    </div>
  );
}

function GoogleG() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
    </svg>
  );
}
