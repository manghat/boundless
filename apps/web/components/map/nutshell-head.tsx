"use client";
/**
 * The head of a concept's panel: the learner's Nutshell, with Broadly's
 * definition a tap below. Theirs to edit (saved as written) or remove. A
 * removed one leaves a lasting "Bring back your nutshell" button: no toast and
 * no timeout, until they keep a new one. A faint line marks it worth another
 * look while a Fact under it is shaky; the reason is a tap away.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { NutshellChange } from "@/lib/learning/map-service";
import { NUTSHELL_MAX_CHARS, type ConceptNutshell } from "@/lib/learning/nutshell";

const quiet = "text-caption text-ink-faint underline-offset-2 hover:text-ink-soft hover:underline disabled:opacity-50";

export function NutshellHead({ conceptId, read, definition, editable = true }: { conceptId: string; read: ConceptNutshell; definition: string | null; /** Off on a hover card, which would drop a draft as the pointer drifts off. */ editable?: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(read.nutshell?.text ?? "");
  const [reason, setReason] = useState(false);
  const [broadlys, setBroadlys] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change = async (body: NutshellChange) => {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/map/nutshell", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    setBusy(false);
    if (!res?.ok) return setError(((await res?.json().catch(() => null)) as { error?: string } | null)?.error ?? "That didn't go through. Try again.");
    setEditing(false);
    if (body.action === "bring-back") setBroadlys(false);
    router.refresh();
  };

  const definitionLine = definition ? <p className="mt-0.5 text-small leading-relaxed text-ink-soft">{definition}</p> : null;
  const failed = error && (
    <p role="alert" className="mt-1 text-small text-ink-soft">
      {error}
    </p>
  );

  if (!read.nutshell) {
    return (
      <div>
        {definitionLine}
        {read.canBringBack && (
          <button type="button" disabled={busy} onClick={() => change({ action: "bring-back", conceptId })} className="mt-1.5 text-small text-ink-soft underline underline-offset-2 hover:text-ink disabled:opacity-50">
            Bring back your nutshell
          </button>
        )}
        {failed}
      </div>
    );
  }

  const trimmed = text.trim();
  return (
    <div className="mt-1">
      <p className="eyebrow">Your nutshell</p>
      {editing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void change({ action: "edit", conceptId, text: trimmed });
          }}
        >
          <textarea
            aria-label="Your nutshell"
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={NUTSHELL_MAX_CHARS}
            rows={3}
            className="mt-1 block w-full resize-none rounded-[var(--radius-control)] border border-rule bg-paper-raised px-2.5 py-2 text-ui leading-relaxed outline-none focus:border-ink-faint"
          />
          <div className="mt-1 flex items-center gap-3">
            <button type="submit" disabled={busy || !trimmed} className={quiet}>
              Save
            </button>
            <button type="button" disabled={busy} onClick={() => setEditing(false)} className={quiet}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="mt-0.5 text-ui leading-relaxed text-ink">{read.nutshell.text}</p>
          {read.nutshell.worthAnotherLook && (
            <p className="mt-0.5 text-caption text-ink-faint">
              <button type="button" aria-expanded={reason} onClick={() => setReason((r) => !r)} className={quiet}>
                Worth another look
              </button>
              {reason && " · A fact under this idea has slipped lately. This lifts by itself once it lands again."}
            </p>
          )}
          <div className="mt-1 flex items-center gap-3">
            {editable && (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setText(read.nutshell?.text ?? "");
                  setEditing(true);
                }}
                className={quiet}
              >
                Edit
              </button>
            )}
            <button type="button" disabled={busy} onClick={() => change({ action: "remove", conceptId })} className={quiet}>
              Remove
            </button>
          </div>
        </>
      )}
      {failed}
      {definition && (
        <div className="mt-1.5">
          <button type="button" aria-expanded={broadlys} onClick={() => setBroadlys((b) => !b)} className={quiet}>
            Broadly&apos;s definition
          </button>
          {broadlys && definitionLine}
        </div>
      )}
    </div>
  );
}
