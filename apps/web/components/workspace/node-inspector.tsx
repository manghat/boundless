"use client";
/**
 * Beneath the map: for the selected idea, where it's taught (as links into
 * the Study View) and a way to show it. The map's own card describes the
 * idea; this answers "so where do I go for it?" When the learner already
 * showed it in another outcome, it offers to count that here too.
 */
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { LedgerOffer } from "@/lib/learning/ledger";
import { heldUpLine } from "@/lib/learning/follow-ups";
import { formatTime } from "@/lib/learning/map";
import { HeldUpMark } from "@/components/map/state-glyph";
import type { Challenge, MapNode, MapProgress, ProgressState } from "@/lib/learning/schemas";
import type { GapView } from "./derive";
import type { AttachmentEntry } from "./types";
import { StateMark, STATE_WORDS } from "./ui";

export function NodeInspector({
  node,
  state,
  entries,
  outcomeId,
  gap,
  challenges,
  carryOver,
  carriedFrom,
  heldUp,
  onCarryOver,
  onOpenChallenge,
  onClear,
}: {
  node: MapNode | null;
  state: ProgressState;
  entries: AttachmentEntry[];
  outcomeId: string;
  gap: GapView | undefined;
  challenges: { challenge: Challenge; attachmentId: string }[];
  /** This idea was demonstrated in another outcome and isn't yet here. */
  carryOver: LedgerOffer | null;
  /** Accepted progress that was carried over from another outcome. */
  carriedFrom: MapProgress[string]["carriedFrom"];
  /** The latest Follow-up Challenge round this demonstrated idea held up in. */
  heldUp?: MapProgress[string]["heldUp"];
  onCarryOver: (nodeId: string) => Promise<void>;
  onOpenChallenge: (challenge: Challenge, attachmentId: string) => void;
  onClear: () => void;
}) {
  const reduce = useReducedMotion();

  const taught = node
    ? entries.flatMap((entry) =>
        entry.view.segments.flatMap((call) => {
          const seg = entry.attachment.resource.segments[call.index];
          if (!seg || call.fit === "skip" || !seg.conceptIds.includes(node.id)) return [];
          return [{ entry, call, seg }];
        }),
      )
    : [];
  const tries = node ? challenges.filter((c) => c.challenge.nodeIds.includes(node.id)) : [];

  return (
    <div className="mb-6" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        {node ? (
          <motion.div
            key={node.id}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-[var(--radius-card)] bg-paper-raised px-3.5 py-3 ring-1 ring-rule-soft"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-x-1.5 text-[0.6875rem] text-ink-faint">
                  <StateMark state={state} />
                  <span className="text-ink-soft">{STATE_WORDS[state]}</span>
                  {node.coverage === "not-covered" ? <span>· not covered by anything you’ve added</span> : node.coverage === "partial" ? <span>· partly covered</span> : null}
                </p>
                <p className="display mt-1 text-[1rem]">{node.label}</p>
                {node.description ? <p className="mt-0.5 text-[0.75rem] leading-relaxed text-ink-soft">{node.description}</p> : null}
              </div>
              <button
                type="button"
                onClick={onClear}
                aria-label="Close idea details"
                className="relative -mr-1 -mt-0.5 grid size-6 shrink-0 place-items-center rounded-md text-ink-faint after:absolute after:-inset-1.5 after:content-[''] transition-colors hover:bg-paper-sunk hover:text-ink"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            </div>

            {carryOver ? (
              <CarryOverOffer key={carryOver.conceptId} offer={carryOver} onAccept={() => onCarryOver(carryOver.conceptId)} />
            ) : carriedFrom ? (
              <p className="mt-2 text-[0.75rem] leading-relaxed text-ink-soft">
                Counted from{" "}
                <Link href={`/o/${carriedFrom.outcomeId}`} className="text-ink underline-offset-4 hover:text-living hover:underline">
                  ‘{carriedFrom.outcomeLabel}’
                </Link>
                , where you showed it.
              </p>
            ) : null}

            {heldUp ? (
              <p className="mt-2 flex items-start gap-1.5 text-[0.75rem] leading-relaxed text-ink-soft">
                <HeldUpMark size={13} className="mt-0.5" />
                <span>{heldUpLine(heldUp.round)}</span>
              </p>
            ) : null}

            {gap ? (
              <p className="mt-2 rounded-md bg-dusk-wash px-2.5 py-1.5 text-[0.75rem] leading-relaxed text-ink">
                <span className="font-medium">Still open:</span> {gap.title}.{" "}
                {gap.closureTarget ? <span className="text-ink-soft">{gap.closureTarget}</span> : null}
              </p>
            ) : null}

            <div className="mt-3">
              <p className="eyebrow">Where it’s taught</p>
              {taught.length > 0 ? (
                <ul className="mt-1 divide-y divide-rule-soft">
                  {taught.map(({ entry, call, seg }) => (
                    <li key={`${entry.attachment.id}-${call.index}`}>
                      <Link
                        href={`/o/${outcomeId}/watch/${entry.attachment.id}?t=${Math.round(seg.start)}`}
                        className="group flex items-center gap-2.5 rounded-md py-2 text-[0.8125rem] transition-colors hover:text-living"
                      >
                        <span className="w-9 shrink-0 font-mono text-[0.6875rem] text-ink-faint">{formatTime(seg.start)}</span>
                        <span className="min-w-0 flex-1">
                          <span className="font-medium">{seg.title}</span>
                          <span className={cn("ml-2 text-xs", call.fit === "core" ? "text-living" : "text-ember-deep")}>
                            {call.fit === "core" ? "Core" : "Useful"}
                          </span>
                          {entries.length > 1 ? <span className="block truncate text-xs text-ink-faint">{entry.attachment.resource.title}</span> : null}
                        </span>
                        <ArrowUpRight className="size-4 shrink-0 text-ink-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-[0.75rem] leading-relaxed text-ink-soft">
                  Nothing you’ve added teaches this directly yet.
                  {gap?.resourceCriteria ? " The pocket below says what kind of resource would." : ""}
                </p>
              )}
            </div>

            {tries.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {tries.slice(0, 2).map(({ challenge, attachmentId }) => (
                  <button
                    key={challenge.id}
                    type="button"
                    onClick={() => onOpenChallenge(challenge, attachmentId)}
                    className="rounded-md border border-rule bg-paper px-2.5 py-1 text-[0.75rem] font-medium text-ink transition-colors hover:border-living hover:text-living"
                  >
                    Show it: {challenge.title}
                  </button>
                ))}
              </div>
            ) : null}
          </motion.div>
        ) : (
          <motion.p key="hint" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="px-1 text-[0.8125rem] text-ink-faint">
            Tap an idea on the map to see where it’s taught.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function CarryOverOffer({ offer, onAccept }: { offer: LedgerOffer; onAccept: () => Promise<void> }) {
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
  return (
    <div className="mt-2 rounded-md bg-living-wash px-2.5 py-2 text-[0.75rem] leading-relaxed text-ink">
      <p>You showed this in ‘{offer.outcomeLabel}’. Count it here?</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="secondary"
          disabled={status === "saving"}
          onClick={async () => {
            setStatus("saving");
            try {
              await onAccept();
            } catch {
              setStatus("error");
            }
          }}
        >
          {status === "saving" ? "Counting it…" : "Count it here"}
        </Button>
        {status === "error" ? <span className="text-ink-soft">That didn’t save. Try again in a moment.</span> : null}
      </div>
    </div>
  );
}
