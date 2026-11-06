"use client";

import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/** Copies, and says whether it worked: the clipboard can be missing or refused. */
async function copied(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * The prompt a learner gives their own AI, there to read, with one tap to copy
 * it. If the clipboard says no, the text is selected for them to copy by hand.
 * The words come as a prop because `lib/ai/prompts.ts` stays on the server.
 */
export function CopyPrompt({ prompt, next }: { prompt: string; next: string }) {
  const id = useId();
  const box = useRef<HTMLTextAreaElement>(null);
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  const copy = async () => {
    const ok = await copied(prompt);
    setState(ok ? "copied" : "failed");
    if (ok) return;
    box.current?.focus();
    box.current?.select();
  };

  return (
    <div>
      <label htmlFor={id} className="sr-only">
        The prompt for your AI
      </label>
      <textarea
        ref={box}
        id={id}
        readOnly
        value={prompt}
        rows={5}
        onFocus={(e) => e.currentTarget.select()}
        className="w-full resize-y rounded-[var(--radius-control)] border border-rule bg-paper-raised px-3 py-2 text-small leading-relaxed text-ink-soft focus:border-ink-faint focus:outline-none"
      />
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <Button type="button" variant="secondary" onClick={() => void copy()}>
          {state === "copied" ? "Copied" : "Copy the prompt"}
        </Button>
        <p className="min-w-0 flex-1 text-small text-ink-soft" aria-live="polite">
          {state === "failed" ? "Your browser wouldn't let me copy it. It's selected above, so copy it from there." : next}
        </p>
      </div>
    </div>
  );
}
