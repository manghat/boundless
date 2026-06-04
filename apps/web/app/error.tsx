"use client";

import { RouteRecovery } from "@/components/route-recovery";

export default function RootError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <RouteRecovery kind="error" onRetry={reset} />;
}
