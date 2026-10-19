"use client";
/**
 * Opening a Follow-up Challenge from the Desk: stream its transfer challenge
 * (generated once, then stored), then hand it to the coach as a `follow-up`
 * challenge. While it streams, a small card shows the new situation taking shape.
 */
import { useEffect, useRef, useState } from "react";
import { useObject } from "@ai-sdk/react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { transferChallenge, type Challenge } from "@/lib/learning/schemas";
import { friendlyError } from "./derive";
import { SkeletonLines } from "./ui";

export type OpeningFollowUp = { id: string; nodeId: string; nodeLabel: string };

export function FollowUpOpener({
  followUp,
  onReady,
  onDismiss,
}: {
  followUp: OpeningFollowUp;
  onReady: (challenge: Challenge) => void;
  onDismiss: () => void;
}) {
  const ready = useRef(onReady);
  useEffect(() => {
    ready.current = onReady;
  });

  const [incomplete, setIncomplete] = useState(false);
  const { object, submit, error: streamError, isLoading } = useObject({
    api: `/api/follow-ups/${followUp.id}/challenge`,
    schema: transferChallenge,
    onFinish: ({ object: done }) => {
      if (done) ready.current({ ...done, id: followUp.id, nodeIds: [followUp.nodeId] });
      else setIncomplete(true);
    },
  });
  const error = streamError ?? (incomplete ? new Error("The new situation came out incomplete. Nothing was lost — try again.") : null);
  const retry = () => {
    setIncomplete(false);
    submit({});
  };

  // One generation per mount. (React's dev double-mount must not start a second.)
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    submit({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="status"
      className="fixed right-4 bottom-4 z-40 w-[min(22rem,calc(100vw-2rem))] rounded-[var(--radius-card)] border border-rule bg-paper-raised p-4 shadow-[var(--shadow-lift)]"
      style={{ animation: "var(--animate-rise)" }}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="eyebrow">Worth revisiting · {followUp.nodeLabel}</p>
          {error ? (
            <p className="mt-2 text-[0.8125rem] leading-relaxed text-ink-soft">{friendlyError(error, "I couldn't set up a new situation just now. Try again?")}</p>
          ) : (
            <>
              <p className="display mt-2 text-[0.9375rem] font-medium leading-snug">{object?.title ?? "Setting up a new situation…"}</p>
              {object?.prompt ? <p className="mt-1.5 line-clamp-4 text-[0.75rem] leading-relaxed text-ink-soft">{object.prompt}</p> : <SkeletonLines lines={2} className="mt-2" label="Setting up a new situation" />}
            </>
          )}
        </div>
        <button type="button" onClick={onDismiss} className="-mt-1 -mr-1 grid size-6 place-items-center rounded-md text-ink-faint hover:text-ink" aria-label="Not now">
          <X className="size-3.5" aria-hidden />
        </button>
      </div>
      {error && !isLoading ? (
        <div className="mt-3 flex gap-2">
          <Button size="sm" onClick={retry}>
            Try again
          </Button>
          <Button size="sm" variant="ghost" onClick={onDismiss}>
            Not now
          </Button>
        </div>
      ) : null}
    </div>
  );
}
