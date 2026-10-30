"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SandboxFrameTarget } from "./flag";
import { wrap } from "./wrap";

const MIN_HEIGHT = 200;
const MAX_HEIGHT = 2000;

/**
 * Shows one generated-HTML interactive in `<iframe sandbox="allow-scripts">`,
 * wrapped with Broadly's CSP and tokens. Dev and preview run it from `srcdoc`;
 * production loads the separate sandbox origin's host page and posts the
 * document to it (see README.md). The frame sizes itself to the document's
 * height. Errors and CSP violations go to `onProblem`, never on screen: the
 * document passed its checks, and a learner can't act on a stack trace.
 */
export function SandboxFrame({
  title,
  html,
  target,
  onProblem,
}: {
  /** What the interactive shows, for screen readers. */
  title: string;
  /** The document as built (unwrapped). */
  html: string;
  target: SandboxFrameTarget;
  onProblem?: (problem: string) => void;
}) {
  const [height, setHeight] = useState(560);
  const ref = useRef<HTMLIFrameElement>(null);
  const doc = useMemo(() => wrap(html), [html]);
  const onProblemRef = useRef(onProblem);
  useEffect(() => {
    onProblemRef.current = onProblem;
  }, [onProblem]);

  useEffect(() => {
    const frame = ref.current;
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame?.contentWindow || !e.data || typeof e.data !== "object") return;
      const data = e.data as { t?: unknown; h?: unknown; m?: unknown };
      if (data.t === "ready" && target.kind === "origin") {
        // The frame's origin is opaque under the sandbox, so "*" is the only target that reaches it.
        frame.contentWindow?.postMessage({ t: "doc", html: doc }, "*");
      }
      if (data.t === "height" && typeof data.h === "number") setHeight(Math.min(Math.max(data.h, MIN_HEIGHT), MAX_HEIGHT));
      if (data.t === "error" || data.t === "csp") onProblemRef.current?.(`${data.t}: ${String(data.m).slice(0, 200)}`);
    };
    window.addEventListener("message", onMessage);
    // A srcdoc frame may have loaded before hydration; ask it for its height.
    frame?.contentWindow?.postMessage("ping", "*");
    return () => window.removeEventListener("message", onMessage);
  }, [doc, target.kind]);

  return (
    <iframe
      ref={ref}
      title={title}
      sandbox="allow-scripts"
      {...(target.kind === "origin" ? { src: `${target.origin}/` } : { srcDoc: doc })}
      onLoad={() => ref.current?.contentWindow?.postMessage("ping", "*")}
      style={{ height }}
      className="block w-full rounded-card border border-rule bg-paper"
    />
  );
}
