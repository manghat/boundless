"use client";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/** When reading stops: say so plainly, say nothing is lost, and offer the way forward. */
export function FailurePanel({ message, hasPartial, onRetry, retrying }: { message: string; hasPartial: boolean; onRetry: () => void; retrying: boolean }) {
  return (
    <div role="alert" className="rounded-[1.75rem] border border-danger/25 bg-paper-raised p-6 shadow-[var(--shadow-lift)] sm:p-8">
      <p className="eyebrow text-danger">Reading stopped</p>
      <h2 className="display mt-2 text-[1.75rem] font-medium">Broadly lost the thread.</h2>
      <p className="mt-2 max-w-xl text-[0.9375rem] leading-relaxed text-ink-soft">
        {message}
        {hasPartial ? " Here’s what it had worked out before it stopped — trying again will pick the read back up from the start." : ""}
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button onClick={onRetry} disabled={retrying}>
          <RefreshCw className={retrying ? "size-4 animate-spin" : "size-4"} aria-hidden /> {retrying ? "Trying again…" : "Try reading it again"}
        </Button>
        <Link href="/" className="inline-flex h-10 items-center rounded-[var(--radius-control)] px-4 text-sm text-ink-soft hover:bg-paper-sunk hover:text-ink">
          Back to your desk
        </Link>
      </div>
    </div>
  );
}
