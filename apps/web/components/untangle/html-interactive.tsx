"use client";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { SandboxFrameTarget } from "@/lib/interactives/html/flag";
import { SandboxFrame } from "@/lib/interactives/html/sandbox-frame";
import type { UntangleState, UntangleStep } from "@/lib/learning/untangle";
import { carryHtmlBuilds, htmlBuildTimedOut } from "@/lib/learning/untangle-html";

/** Drops the learner never needs to hear about: skipped for their pool, or the fallback turned off mid-build. */
const QUIET_DROPS = new Set(["budget", "off"]);

/**
 * The generated-HTML interactive under a teaching (#247): a placeholder while
 * it builds, then the document in its sandboxed frame, or a short line when
 * it didn't build. A build pending past `HTML_BUILD_TIMEOUT_MS` (as of `now`)
 * didn't build, as the server reads it. `frame` is null with the fallback
 * off: then nothing shows.
 */
export function HtmlInteractiveSlot({ step, frame, now }: { step: UntangleStep; frame: SandboxFrameTarget | null; now: Date }) {
  if (!frame) return null;
  if (step.htmlInteractive !== undefined) {
    return <SandboxFrame title={`Something to play with: ${step.teaching?.fact ?? "this Fact"}`} html={step.htmlInteractive} target={frame} />;
  }
  const timedOut = htmlBuildTimedOut(step, now);
  if (step.htmlPending && !timedOut) {
    return (
      <p role="status" className="flex items-center gap-2 text-small text-ink-faint">
        <Loader2 className="size-3.5 animate-spin" aria-hidden />
        Building something you can play with…
      </p>
    );
  }
  if (timedOut || (step.htmlDropped && !QUIET_DROPS.has(step.htmlDropped.reason))) {
    return <p className="text-small text-ink-faint">Couldn’t build this one.</p>;
  }
  return null;
}

const POLL_MS = 5000;

/**
 * While a step waits on a generated-HTML build, ask the server for the
 * Untangle every few seconds and fold in only the builds (never the rest,
 * so a step in flight isn't undone). Stops once none is pending, or every
 * pending one has waited past `HTML_BUILD_TIMEOUT_MS`. Returns the time the
 * page last looked, for `HtmlInteractiveSlot`.
 */
export function useHtmlBuilds(state: UntangleState, setState: (f: (s: UntangleState) => UntangleState) => void, frame: SandboxFrameTarget | null): Date {
  const [now, setNow] = useState(() => new Date());
  // Which builds are still worth waiting on; a new one starts the wait afresh.
  const waitingOn = state.steps.flatMap((s, i) => (s.htmlPending && !htmlBuildTimedOut(s, now) ? [i] : [])).join(",");
  const pending = !!frame && waitingOn !== "";
  useEffect(() => {
    if (!pending) return;
    let stopped = false;
    const timer = setInterval(async () => {
      const res = await fetch(`/api/untangles/${state.id}`).catch(() => null);
      const body = (await res?.json().catch(() => null)) as { state?: UntangleState } | null;
      if (stopped) return;
      if (res?.ok && body?.state) setState((cur) => carryHtmlBuilds(body.state!, cur));
      setNow(new Date());
    }, POLL_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [pending, waitingOn, state.id, setState]);
  return now;
}
