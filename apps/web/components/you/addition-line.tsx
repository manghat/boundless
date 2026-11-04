"use client";

import Link from "next/link";
import { useState } from "react";
import { ADDITION_LIMIT, type AdditionFrom, type AdditionStatus } from "@/lib/learning/learner-context";

const quiet = "text-small text-ink-soft underline underline-offset-2 hover:text-ink disabled:opacity-50";
const FAILED = "That didn't go through. Try again in a moment.";

async function post(path: string, body?: unknown): Promise<{ ok: boolean; json: Record<string, unknown> }> {
  const res = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }).catch(() => null);
  const json = ((await res?.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  return { ok: !!res?.ok, json };
}

/**
 * Under a reply: "Keep this in mind?", or the quiet line that says it was. An
 * addition is never silent. Nothing here reaches the Learner Context until the
 * learner answers, unless they allowed it.
 */
export function AdditionLine({ from, text, status, additionId }: { from: AdditionFrom; text: string; status: AdditionStatus; additionId: string | null }) {
  const [now, setNow] = useState({ status, id: additionId, text });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(text);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (act: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    await act();
    setBusy(false);
  };

  const keep = (always: boolean) =>
    run(async () => {
      const res = await post("/api/you/additions", { answer: "keep", from, text: editing ? draft : now.text, always });
      if (!res.ok) return setError((res.json.error as string | undefined) ?? FAILED);
      const kept = res.json.addition as { id: string | null; text: string };
      setEditing(false);
      setNow({ status: "kept", id: kept.id, text: kept.text });
    });
  const decline = () =>
    run(async () => {
      const res = await post("/api/you/additions", { answer: "decline", from });
      if (!res.ok) return setError((res.json.error as string | undefined) ?? FAILED);
      setNow((n) => ({ ...n, status: "declined" }));
    });
  const undo = () =>
    run(async () => {
      if (!now.id) return;
      const res = await post(`/api/you/additions/${now.id}/undo`);
      if (!res.ok) return setError(FAILED);
      if (!res.json.undone) return setError("You've reworded that line, so it's yours now and it stays.");
      setNow((n) => ({ ...n, status: "undone" }));
    });

  if (now.status === "declined" || now.status === "undone") return null;

  if (now.status !== "proposed")
    return (
      <p className="text-small text-ink-faint">
        <Link href="/you" className="hover:text-ink-soft">
          {now.status === "added" ? "Added to what I keep in mind" : "Kept in mind"}
        </Link>
        {now.id && (
          <>
            {" · "}
            <button type="button" disabled={busy} onClick={() => void undo()} className={quiet}>
              Undo
            </button>
          </>
        )}
        {error && <span className="ml-2">{error}</span>}
      </p>
    );

  return (
    <div className="border-t border-rule-soft pt-3">
      <p className="text-small font-medium text-ink-soft">Keep this in mind?</p>
      {editing ? (
        <textarea
          autoFocus
          aria-label="The line to keep"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={2}
          maxLength={ADDITION_LIMIT}
          className="mt-1.5 w-full rounded-[var(--radius-control)] border border-rule bg-paper px-2.5 py-1.5 text-ui focus:border-ink-faint focus:outline-none"
        />
      ) : (
        <p className="mt-1 text-ui">“{now.text}”</p>
      )}
      <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <button type="button" disabled={busy || !draft.trim()} onClick={() => void keep(false)} className="text-small font-medium text-ink underline underline-offset-2 disabled:opacity-50">
          Keep
        </button>
        {!editing && (
          <button type="button" disabled={busy} onClick={() => setEditing(true)} className={quiet}>
            Edit
          </button>
        )}
        <button type="button" disabled={busy} onClick={() => void decline()} className={quiet}>
          No thanks
        </button>
      </p>
      <p className="mt-1">
        <button type="button" disabled={busy || !draft.trim()} onClick={() => void keep(true)} className={quiet}>
          Keep, and add these without asking from now on
        </button>
      </p>
      {error && <p className="mt-1 text-small text-ink-soft">{error}</p>}
    </div>
  );
}
