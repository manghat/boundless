"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { VerdictState } from "@/app/owner/common-ground/actions";

/**
 * Promote or Retire one pair: the button opens a one-line reason, and the
 * save is refused without one.
 */
export function VerdictForm({
  action,
  aKey,
  bKey,
  verdict,
}: {
  action: (prev: VerdictState, form: FormData) => Promise<{ error: string | null }>;
  aKey: string;
  bKey: string;
  verdict: "same" | "different";
}) {
  const [state, submit, pending] = useActionState(action, null);
  const label = verdict === "same" ? "Promote" : "Retire";
  return (
    <details className="group">
      <summary className="cursor-pointer list-none text-small text-ink-soft underline-offset-2 hover:text-ink hover:underline">{label}</summary>
      <form action={submit} className="mt-2 flex flex-wrap items-center gap-2">
        <input type="hidden" name="aKey" value={aKey} />
        <input type="hidden" name="bKey" value={bKey} />
        <input type="hidden" name="verdict" value={verdict} />
        <input
          name="reason"
          required
          aria-label={`Why ${label.toLowerCase()} this?`}
          placeholder="One line on why"
          className="h-7 min-w-56 flex-1 rounded-[var(--radius-control)] border border-rule bg-paper-raised px-2 text-small text-ink placeholder:text-ink-faint"
        />
        <Button type="submit" size="sm" variant="secondary" disabled={pending}>
          {pending ? "Saving…" : label}
        </Button>
        {state?.error ? <p className="w-full text-small text-danger">{state.error}</p> : null}
      </form>
    </details>
  );
}
