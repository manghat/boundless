"use client";
// PROTOTYPE (#224, approach B). Throwaway: never merged.
import { useEffect, useMemo, useRef, useState } from "react";
import { wrap } from "./wrap";

type Doc = { label: string; html: string };

export function SandboxFrame({ title, docs }: { title: string; docs: Doc[] }) {
  const [i, setI] = useState(0);
  const [height, setHeight] = useState(560);
  const [errors, setErrors] = useState<string[]>([]);
  const ref = useRef<HTMLIFrameElement>(null);
  const srcDoc = useMemo(() => wrap(docs[i]?.html ?? ""), [docs, i]);

  useEffect(() => {
    setErrors([]);
    const onMessage = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow || !e.data || typeof e.data !== "object") return;
      if (e.data.t === "height" && typeof e.data.h === "number") setHeight(Math.min(Math.max(e.data.h, 200), 2000));
      if (e.data.t === "error" || e.data.t === "csp") setErrors((x) => [...x, `${e.data.t}: ${String(e.data.m).slice(0, 160)}`]);
    };
    window.addEventListener("message", onMessage);
    // The frame may have loaded before hydration; ask it for its height.
    ref.current?.contentWindow?.postMessage("ping", "*");
    return () => window.removeEventListener("message", onMessage);
  }, [i]);

  if (docs.length === 0) return <p className="text-ui text-ink-faint">No passing build for this Fact.</p>;

  return (
    <div>
      {docs.length > 1 && (
        <div className="mb-2 flex flex-wrap gap-1.5" role="tablist" aria-label="Generations">
          {docs.map((d, k) => (
            <button
              key={d.label}
              role="tab"
              aria-selected={k === i}
              onClick={() => setI(k)}
              className={`min-h-9 rounded-control border px-3 font-mono text-caption ${k === i ? "border-ink bg-ink text-paper" : "border-rule text-ink-soft"}`}
            >
              {d.label}
            </button>
          ))}
        </div>
      )}
      <iframe
        ref={ref}
        key={i}
        title={title}
        sandbox="allow-scripts"
        srcDoc={srcDoc}
        onLoad={() => ref.current?.contentWindow?.postMessage("ping", "*")}
        style={{ height }}
        className="block w-full rounded-card border border-rule bg-paper"
      />
      {errors.length > 0 && (
        <ul className="mt-2 font-mono text-caption text-danger">
          {errors.map((e, k) => (
            <li key={k}>{e}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
