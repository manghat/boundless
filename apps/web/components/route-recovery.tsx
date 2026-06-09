import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/**
 * Shared route-level recovery convention. Learner routes reuse this so loading,
 * not-found, and unexpected-error presentation stays consistent instead of each
 * route reimplementing ad hoc local message states. Copy stays learner-friendly
 * — never asks a learner to inspect logs or a stack trace.
 */
export type RouteRecoveryKind = "error" | "not-found";

type RecoveryContent = {
  readonly title: string;
  readonly description: string;
  readonly actionLabel: string;
};

const CONTENT: Record<RouteRecoveryKind, RecoveryContent> = {
  error: {
    title: "Something went wrong on our end",
    description:
      "We hit an unexpected problem loading this part of your Learning Map. Your work is safe — try again in a moment.",
    actionLabel: "Try again",
  },
  "not-found": {
    title: "We couldn't find that",
    description:
      "This Learning Resource or outcome isn't available. It may have been removed, or the link may be out of date.",
    actionLabel: "Back to home",
  },
};

export function routeRecoveryContent(kind: RouteRecoveryKind): RecoveryContent {
  return CONTENT[kind];
}

export function RouteRecovery({
  kind,
  onRetry,
}: {
  kind: RouteRecoveryKind;
  onRetry?: () => void;
}) {
  const content = routeRecoveryContent(kind);
  return (
    <main
      data-testid="route-recovery"
      className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 py-24"
    >
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>{content.title}</CardTitle>
          <CardDescription>{content.description}</CardDescription>
        </CardHeader>
      </Card>
      <div className="flex items-center gap-3">
        {onRetry ? (
          <Button data-testid="route-recovery-retry" onClick={onRetry}>
            {content.actionLabel}
          </Button>
        ) : (
          <Button asChild data-testid="route-recovery-home">
            <Link href="/">{content.actionLabel}</Link>
          </Button>
        )}
      </div>
    </main>
  );
}
