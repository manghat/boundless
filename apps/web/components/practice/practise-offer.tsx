"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Waiting } from "@/components/ui/waiting";
import { cn } from "@/lib/cn";
import { postForId } from "@/lib/post-for-id";

/**
 * A way into practice offered in passing: right after watching a video, or
 * right after an Untangle's teaching. One quiet card, a button and a Not now.
 * `body` says where the learner came from (`{ from: "video", resourceId }`,
 * `{ from: "taught" }`), which scopes the session to what they just met.
 */
export function PractiseOffer({
  outcomeId,
  body,
  eyebrow,
  title,
  line,
  className,
}: {
  outcomeId: string;
  body: Record<string, unknown>;
  eyebrow: string;
  title: string;
  line: string;
  className?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (hidden) return null;

  const start = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const out = await postForId(`/api/outcomes/${outcomeId}/practice`, body);
    if ("error" in out) {
      setBusy(false);
      setError(out.error);
      return;
    }
    router.push(`/o/${outcomeId}/practice/${out.id}`);
  };

  return (
    <div className={cn("rounded-[var(--radius-card)] border border-rule bg-paper-raised p-4", className)}>
      <p className="eyebrow">{eyebrow}</p>
      <p className="display mt-1 text-lead">{title}</p>
      <p className="mt-1 text-small leading-relaxed text-ink-soft">{line}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button disabled={busy} onClick={start}>
          Try some problems
        </Button>
        <button type="button" onClick={() => setHidden(true)} className="text-small text-ink-soft underline-offset-2 hover:text-ink hover:underline">
          Not now
        </button>
        {busy && <Waiting context="problem" className="basis-full" />}
        {error && (
          <p role="alert" className="text-small text-ink-soft">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
