"use client";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import type { Learner } from "@/lib/learner";
import { SignInLink } from "./sign-in-link";

export function LearnerMenu({ learner }: { learner: Learner }) {
  // A guest's only account action: keep what they made.
  if (learner.isGuest)
    return (
      <div className="flex items-center gap-2">
        <span className="hidden text-small text-ink-faint sm:inline">Trying Broadly as a guest.</span>
        <SignInLink label="Sign in to keep this" variant="secondary" />
      </div>
    );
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
