"use client";
/**
 * The Coach panel: an Evidence Conversation in a side sheet (right on desktop,
 * bottom sheet on mobile) — not a page. It opens with the challenge, coaches one
 * short question at a time, and finishes with a streamed, specific read of what
 * the learner showed, whose map updates only move if the learner says so.
 *
 * Hosts keep it mounted and toggle `open`, so a conversation survives closing
 * the panel to keep watching. The props interface is shared; optional props may
 * be added.
 */
import { useCallback, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, useDragControls, useReducedMotion } from "motion/react";
import type { Challenge, ChallengeSource, MapNode, ProgressState } from "@/lib/learning/schemas";
import { cn } from "@/lib/cn";
import { CoachSession } from "./coach-session";
import { useIsClient, useKeyboardInset, useMediaQuery } from "./use-env";

export type CoachPanelProps = {
  outcomeId: string;
  outcomeLabel: string;
  /** The attachment the learner is working from, if any (gives the coach segment context). */
  attachmentId: string | null;
  challenge: Challenge;
  /** Where the challenge comes from. Defaults to the attachment's Outcome Plan. */
  source?: ChallengeSource;
  nodes: MapNode[];
  /** Index of the segment being watched, when opened from the Study View. */
  segmentIndex?: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called after the learner accepts map updates, so the host can animate its map. */
  onProgressAccepted?: (updates: { nodeId: string; to: ProgressState }[]) => void;
  /**
   * The learner's current progress state per node. Optional: when given, the panel
   * shows "from → to" for proposed updates and won't propose moves the learner has already made.
   */
  nodeStates?: Record<string, ProgressState>;
};

const FOCUSABLE = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function CoachPanel(props: CoachPanelProps) {
  const isClient = useIsClient();
  if (!isClient) return null;
  return createPortal(<PanelShell {...props} />, document.body);
}

function PanelShell(props: CoachPanelProps) {
  const { open, onOpenChange, outcomeId, challenge } = props;
  const reduce = useReducedMotion();
  const isSheet = !useMediaQuery("(min-width: 768px)");
  const keyboardInset = useKeyboardInset(open && isSheet);
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const dragControls = useDragControls();
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);

  // Move focus in when opened; give it back to whatever opened us when closed.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const t = setTimeout(
      () => {
        if (!panelRef.current?.contains(document.activeElement)) headingRef.current?.focus({ preventScroll: true });
      },
      reduce ? 0 : 320,
    );
    return () => {
      clearTimeout(t);
      if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
    };
  }, [open, reduce]);

  // A bottom sheet is modal: freeze the page behind it.
  useEffect(() => {
    if (!open || !isSheet) return;
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = previous;
    };
  }, [open, isSheet]);

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape" && !e.defaultPrevented && !e.nativeEvent.isComposing) {
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== "Tab" || !isSheet || !panelRef.current) return;
    const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 340, damping: 36, mass: 0.9 };
  // Always start from "closed", so a panel mounted already-open (as hosts do) still glides in.
  const closedPose = isSheet ? { y: "106%", opacity: 1 } : { x: "110%", opacity: 0 };
  const openPose = isSheet ? { y: 0, opacity: 1 } : { x: 0, opacity: 1 };

  return (
    <>
      {isSheet && (
        <motion.div
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: open ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.25 }}
          onClick={close}
          className="fixed inset-0 z-[70] bg-ink/35"
          style={{ pointerEvents: open ? "auto" : "none" }}
        />
      )}

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal={isSheet}
        aria-labelledby={titleId}
        inert={!open}
        onKeyDown={onKeyDown}
        initial={closedPose}
        animate={open ? openPose : closedPose}
        transition={spring}
        drag={isSheet ? "y" : false}
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.5 }}
        dragSnapToOrigin
        onDragEnd={(_, info) => {
          if (info.offset.y > 110 || info.velocity.y > 500) close();
        }}
        className={cn(
          "fixed z-[71] flex flex-col overflow-hidden border-rule bg-paper-raised text-ink shadow-float",
          isSheet
            ? "inset-x-0 rounded-t-[1.5rem] border-t"
            : "bottom-3 right-3 top-3 w-[min(30rem,calc(100vw-1.5rem))] rounded-[var(--radius-card)] border",
        )}
        style={isSheet ? { height: "90dvh", maxHeight: `calc(100dvh - ${keyboardInset}px - 0.75rem)`, bottom: keyboardInset } : undefined}
      >
        {isSheet && (
          <div
            aria-hidden
            onPointerDown={(e) => dragControls.start(e)}
            className="grid h-6 shrink-0 cursor-grab touch-none place-items-center active:cursor-grabbing"
          >
            <span className="h-1 w-10 rounded-full bg-rule" />
          </div>
        )}
        <CoachSession
          key={`${props.source ?? "plan"}:${outcomeId}:${challenge.id}`}
          {...props}
          onClose={close}
          titleId={titleId}
          headingRef={headingRef}
          focusComposerOnOpen={!isSheet}
        />
      </motion.div>
    </>
  );
}
