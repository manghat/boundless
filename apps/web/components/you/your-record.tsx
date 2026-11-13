"use client";
import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button, buttonClass } from "@/components/ui/button";

/**
 * "Your record is yours": download all of it, or delete all of it. Deleting
 * asks for the word typed in, inline (no browser dialogs), then signs out.
 */
export function YourRecord() {
  const [deleting, setDeleting] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const confirmed = typed.trim().toLowerCase() === "delete";

  const remove = async () => {
    if (!confirmed || busy) return;
    setBusy(true);
    setNote(null);
    const res = await fetch("/api/you", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ confirm: "delete" }) }).catch(() => null);
    if (!res?.ok) {
      setBusy(false);
      return setNote("That didn't go through, and nothing was deleted. Try again in a moment.");
    }
    // The session went with the account; signing out just clears the cookie.
    await authClient.signOut().catch(() => {});
    window.location.href = "/";
  };

  return (
    <section aria-labelledby="your-record" className="mt-10 border-t border-rule-soft pt-6">
      <h2 id="your-record" className="eyebrow">
        Your record is yours
      </h2>
      <p className="mt-2 max-w-prose text-ui leading-relaxed text-ink-soft">
        Everything you&apos;ve built here (your maps, your answers, your own words) is yours to take with you or to wipe clean, any time.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <a href="/api/you/export" download className={buttonClass({ variant: "secondary" })}>
          <Download className="size-3.5" aria-hidden />
          Download everything
        </a>
        {!deleting && (
          <button type="button" onClick={() => setDeleting(true)} className="text-small text-ink-soft underline underline-offset-2 hover:text-ink">
            Delete everything
          </button>
        )}
      </div>
      {deleting && (
        <form
          className="mt-4 max-w-prose"
          onSubmit={(e) => {
            e.preventDefault();
            void remove();
          }}
        >
          <label htmlFor="confirm-delete" className="block text-small text-ink-soft">
            This deletes your maps, answers, notes and account for good, and it can&apos;t be brought back. You might download it first. Type <span className="font-medium text-ink">delete</span> to go ahead.
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              id="confirm-delete"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              autoFocus
              className="h-8 w-36 rounded-[var(--radius-control)] border border-rule bg-paper-raised px-3 text-ui text-ink focus:border-ink-faint focus:outline-none"
            />
            <Button type="submit" disabled={!confirmed || busy}>
              {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
              {busy ? "Deleting…" : "Delete everything"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setDeleting(false);
                setTyped("");
                setNote(null);
              }}
            >
              Keep it
            </Button>
          </div>
        </form>
      )}
      {note && (
        <p role="alert" className="mt-2 text-small text-ink-soft">
          {note}
        </p>
      )}
    </section>
  );
}
