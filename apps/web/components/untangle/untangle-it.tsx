"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import type { GapUntangle } from "@/lib/learning/gap-untangle";
import type { UntangleGap } from "@/lib/learning/untangle";

/**
 * Untangle it, on a video outcome's gap. With no Untangle yet it starts the
 * outcome's one Untangle, its Route pre-filled from `gaps` (the tapped one
 * first). Once the gap is in the Untangle, it links there instead.
 */
export function UntangleIt({ outcomeId, gaps, link, size = "sm" }: { outcomeId: string; gaps: UntangleGap[]; link: GapUntangle | null; size?: "sm" | "md" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (link) {
    return (
      <Link href={link.href} className={buttonClass({ size, variant: "secondary" })}>
        {link.status === "untangled" ? "See how it was untangled" : "Continue the Untangle"} <ArrowRight className="size-3" aria-hidden />
      </Link>
    );
  }

  const start = async () => {
    if (busy || !gaps.length) return;
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/outcomes/${outcomeId}/untangles`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ gaps }),
    }).catch(() => null);
    const body = (await res?.json().catch(() => null)) as { id?: string; error?: string } | null;
    if (!res?.ok || !body?.id) {
      setBusy(false);
      setError(body?.error ?? "Something went sideways on our side. Try again in a moment.");
      return;
    }
    router.push(`/o/${outcomeId}/untangle/${body.id}`);
  };

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Button size={size} onClick={() => void start()} disabled={busy}>
        {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
        {busy ? "Getting ready…" : "Untangle it"}
      </Button>
      {error ? (
        <span role="alert" className="text-small text-ink-soft">
          {error}
        </span>
      ) : null}
    </span>
  );
}
