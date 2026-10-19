"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ClipboardPaste, Link2, Loader2, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { parseYouTubeId } from "@/lib/learning/youtube";
import { ImportError, importResource } from "./import-resource";
import { thumbnailFor } from "./format";

/**
 * The hero input. Paste a YouTube link and Broadly opens the Reading Room.
 * A recognised link shows its thumbnail straight away and, when pasted,
 * goes without needing a second click.
 */
export function ImportBar() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videoId = parseYouTubeId(value);

  const submit = useCallback(
    async (raw: string) => {
      const url = raw.trim();
      if (!url || busy) return;
      if (!parseYouTubeId(url)) {
        setError("That doesn’t look like a YouTube link yet. Paste the full address from your browser’s bar — or try one of the examples below.");
        return;
      }
      setBusy(true);
      setError(null);
      try {
        const resource = await importResource(url);
        router.push(`/read/${resource.id}`);
      } catch (err) {
        setBusy(false);
        setError(err instanceof ImportError ? err.message : "Something went sideways on our side. Try again in a moment.");
      }
    },
    [busy, router],
  );

  // "/" jumps to the input, like search on a good site.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (!text) return;
      setValue(text.trim());
      setError(null);
      if (parseYouTubeId(text)) void submit(text);
      else inputRef.current?.focus();
    } catch {
      // Clipboard access denied — the learner can still paste with the keyboard.
      inputRef.current?.focus();
    }
  }

  return (
    <div className="w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit(value);
        }}
        className={cn(
          "group/bar relative flex flex-col gap-2 rounded-[1.75rem] border bg-paper-raised p-2 shadow-[var(--shadow-float)] sm:flex-row sm:items-center",
          "transition-[border-color,box-shadow] duration-300 ease-[var(--ease-out-soft)]",
          "focus-within:border-living focus-within:shadow-[0_0_0_4px_color-mix(in_oklch,var(--color-living)_16%,transparent),var(--shadow-float)]",
          error ? "border-danger/50" : "border-rule",
        )}
      >
        <label htmlFor="resource-url" className="sr-only">
          A YouTube link to learn from
        </label>
        <div className="flex min-w-0 flex-1 items-center gap-3 pl-3 sm:pl-4">
          <span className="grid h-10 w-[4.25rem] shrink-0 place-items-center overflow-hidden rounded-lg bg-paper-sunk text-ink-faint">
            <AnimatePresence mode="wait" initial={false}>
              {videoId ? (
                <motion.span
                  key={videoId}
                  initial={reduce ? false : { opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="block size-full"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumbnailFor(videoId)} alt="" className="size-full object-cover" />
                </motion.span>
              ) : (
                <motion.span key="link" initial={false} exit={{ opacity: 0 }}>
                  <Link2 className="size-5" aria-hidden />
                </motion.span>
              )}
            </AnimatePresence>
          </span>
          <input
            id="resource-url"
            ref={inputRef}
            value={value}
            disabled={busy}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(null);
            }}
            onPaste={(e) => {
              const text = e.clipboardData.getData("text");
              if (parseYouTubeId(text)) {
                e.preventDefault();
                setValue(text.trim());
                setError(null);
                void submit(text);
              }
            }}
            type="text"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Paste a YouTube link…"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "import-error" : undefined}
            className="h-12 min-w-0 flex-1 bg-transparent text-[1.0625rem] text-ink outline-none placeholder:text-ink-faint focus-visible:outline-none disabled:opacity-60"
          />
          {!value && !busy && (
            <>
              <button
                type="button"
                onClick={pasteFromClipboard}
                className="hidden h-8 items-center gap-1.5 rounded-full px-3 text-[0.8125rem] text-ink-soft transition-colors hover:bg-paper-sunk hover:text-ink sm:inline-flex"
              >
                <ClipboardPaste className="size-3.5" aria-hidden /> Paste
              </button>
              <kbd className="hidden h-6 min-w-6 place-items-center rounded-md border border-rule bg-paper-sunk px-1.5 font-mono text-[0.6875rem] text-ink-faint lg:grid" aria-hidden>
                /
              </kbd>
            </>
          )}
        </div>
        <button
          type="submit"
          disabled={busy || !value.trim()}
          className={cn(
            "inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[1.25rem] bg-ink px-6 text-[0.9375rem] font-medium text-paper",
            "shadow-[0_1px_0_oklch(1_0_0/0.15)_inset,0_6px_16px_-8px_oklch(0.2_0.02_50/0.6)]",
            "transition-[opacity,transform] duration-200 ease-[var(--ease-out-soft)] hover:bg-ink/90 active:scale-[0.98] disabled:opacity-40",
          )}
        >
          {busy ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden /> Opening…
            </>
          ) : (
            <>
              Read it with me <ArrowRight className="size-4 transition-transform group-focus-within/bar:translate-x-0.5" aria-hidden />
            </>
          )}
        </button>
      </form>

      <div className="min-h-6 px-2 pt-3 text-sm" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {error ? (
            <motion.p
              key="error"
              id="import-error"
              role="alert"
              initial={reduce ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-start gap-2 text-danger"
            >
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{error}</span>
            </motion.p>
          ) : busy ? (
            <motion.p key="busy" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="text-ink-soft">
              Opening the video — one moment…
            </motion.p>
          ) : (
            <motion.p key="hint" initial={false} animate={{ opacity: 1 }} className="text-ink-faint">
              Broadly watches the video itself — the diagrams, the code on screen, the demos — not just a transcript.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
