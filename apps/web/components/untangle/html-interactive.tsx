"use client";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { SandboxFrameTarget } from "@/lib/interactives/html/flag";
import { SandboxFrame } from "@/lib/interactives/html/sandbox-frame";
import type { UntangleState, UntangleStep } from "@/lib/learning/untangle";
import { carryHtmlBuilds } from "@/lib/learning/untangle-html";

/** Drops the learner never needs to hear about: skipped for their pool, or the fallback turned off mid-build. */
const QUIET_DROPS = new Set(["budget", "off"]);

/**
 * The generated-HTML interactive under a teaching (#247): a placeholder while
 * it builds, then the document in its sandboxed frame, or a short line when
 * it didn't build. `frame` is null with the fallback off: then nothing shows.
 */
export function HtmlInteractiveSlot({ step, frame, gaveUp }: { step: UntangleStep; frame: SandboxFrameTarget | null; gaveUp: boolean }) {
  if (!frame) return null;
  if (step.htmlInteractive !== undefined) {
    return <SandboxFrame title={`Something to play with: ${step.teaching?.fact ?? "this Fact"}`} html={step.htmlInteractive} target={frame} />;
  }
  if (step.htmlPending && !gaveUp) {
    return (
      <p role="status" className="flex items-center gap-2 text-small text-ink-faint">
        <Loader2 className="size-3.5 animate-spin" aria-hidden />
        Building something you can play with…
      </p>
    );
  }
  if ((step.htmlPending && gaveUp) || (step.htmlDropped && !QUIET_DROPS.has(step.htmlDropped.reason))) {
    return <p className="text-small text-ink-faint">Couldn’t build this one.</p>;
  }
  return null;
}

const POLL_MS = 5000;
/** A build is cut off by the route's 90 s; past this the page stops waiting on it. */
const POLL_TRIES = 30;

/**
 * While a step waits on a generated-HTML build, ask the server for the
 * Untangle every few seconds and fold in only the builds (never the rest,
 * so a step in flight isn't undone). Stops when none is pending, or gives up
 * after a while and says so. Returns whether it gave up.
 */
export function useHtmlBuilds(state: UntangleState, setState: (f: (s: UntangleState) => UntangleState) => void, frame: SandboxFrameTarget | null): boolean {
  // Which builds are pending; a new one starts the wait afresh.
  const waitingOn = state.steps.flatMap((s, i) => (s.htmlPending ? [i] : [])).join(",");
  const [gaveUpOn, setGaveUpOn] = useState<string | null>(null);
  const gaveUp = waitingOn !== "" && gaveUpOn === waitingOn;
  const pending = !!frame && waitingOn !== "" && !gaveUp;
  useEffect(() => {
    if (!pending) return;
    let tries = 0;
    let stopped = false;
    const timer = setInterval(async () => {
      if (++tries > POLL_TRIES) {
        clearInterval(timer);
        setGaveUpOn(waitingOn);
        return;
      }
      const res = await fetch(`/api/untangles/${state.id}`).catch(() => null);
      const body = (await res?.json().catch(() => null)) as { state?: UntangleState } | null;
      if (!stopped && res?.ok && body?.state) setState((cur) => carryHtmlBuilds(body.state!, cur));
    }, POLL_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [pending, waitingOn, state.id, setState]);
  return gaveUp;
}
