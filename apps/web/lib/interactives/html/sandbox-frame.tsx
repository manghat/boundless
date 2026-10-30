"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SandboxFrameTarget } from "./flag";
import { wrap } from "./wrap";

const MIN_HEIGHT = 200;
const MAX_HEIGHT = 2000;

/**
 * What the page sends its frame on mount, on load and when the host page says
 * it's ready: the document (to the sandbox origin's host page, which takes the
 * first and ignores the rest), and a ping asking for the height. Any of the
 * three may be the one that reaches it, since the frame may load before
 * hydration. The frame's origin is opaque under the sandbox, so "*" is the
 * only target that reaches it.
 */
export function greetFrame(win: { postMessage(message: unknown, targetOrigin: string): void } | null, target: SandboxFrameTarget, doc: string): void {
  if (!win) return;
  if (target.kind === "origin") win.postMessage({ t: "doc", html: doc }, "*");
  win.postMessage("ping", "*");
}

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
      if (data.t === "ready") greetFrame(frame.contentWindow, target, doc);
      if (data.t === "height" && typeof data.h === "number") setHeight(Math.min(Math.max(data.h, MIN_HEIGHT), MAX_HEIGHT));
      if (data.t === "error" || data.t === "csp") onProblemRef.current?.(`${data.t}: ${String(data.m).slice(0, 200)}`);
    };
    window.addEventListener("message", onMessage);
    // The frame may have loaded (and the host page said ready) before hydration: greet it now too.
    greetFrame(frame?.contentWindow ?? null, target, doc);
    return () => window.removeEventListener("message", onMessage);
  }, [doc, target]);

  return (
    <iframe
      ref={ref}
      title={title}
      sandbox="allow-scripts"
      {...(target.kind === "origin" ? { src: `${target.origin}/` } : { srcDoc: doc })}
      onLoad={() => greetFrame(ref.current?.contentWindow ?? null, target, doc)}
      style={{ height }}
      className="block w-full rounded-card border border-rule bg-paper"
    />
  );
}
