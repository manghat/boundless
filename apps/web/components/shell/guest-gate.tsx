"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { BroadlyMark } from "@/components/ui/brand";

/**
 * No session yet: quietly start a guest session so the learner can begin
 * immediately. They can keep their maps later by signing in with Google.
 */
export function GuestGate() {
  const router = useRouter();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    authClient.signIn
      .anonymous()
      .then((res) => {
        if (res.error) setError(res.error.message ?? "Could not start a session");
        else router.refresh();
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Could not start a session"));
  }, [router]);

  return (
    <div className="grid min-h-dvh place-items-center">
      <div className="flex flex-col items-center gap-4 text-ink-faint">
        <BroadlyMark className="size-12 animate-breathe" />
        <p className="text-body">{error ?? "Opening your desk…"}</p>
      </div>
    </div>
  );
}
