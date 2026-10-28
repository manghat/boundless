"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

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
    const res = await fetch(`/api/outcomes/${outcomeId}/practice`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const out = (await res?.json().catch(() => null)) as { id?: string; error?: string } | null;
    if (!res?.ok || !out?.id) {
      setBusy(false);
      setError(out?.error ?? "Something went sideways on our side. Try again in a moment.");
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
          {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
          {busy ? "Setting the first problem…" : "Try some problems"}
        </Button>
        <button type="button" onClick={() => setHidden(true)} className="text-small text-ink-soft underline-offset-2 hover:text-ink hover:underline">
          Not now
        </button>
        {error && (
          <p role="alert" className="text-small text-ink-soft">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
