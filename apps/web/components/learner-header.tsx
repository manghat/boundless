import React from "react";
import { SignOutButton } from "@/components/auth-controls";

/**
 * Server-rendered app chrome for authenticated learners. The learner identity
 * is resolved on the server (via the AuthContext boundary); only sign-out is a
 * client island.
 */
export function LearnerHeader({ email }: { email: string }) {
  return (
    <header
      data-testid="learner-header"
      className="border-border/40 flex items-center justify-between border-b px-6 py-3"
    >
      <span className="text-sm font-medium">Broadly Learning</span>
      <div className="flex items-center gap-3 text-sm">
        <span className="text-muted-foreground">{email}</span>
        <SignOutButton />
      </div>
    </header>
  );
}
