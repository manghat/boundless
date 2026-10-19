"use client";
/**
 * Paste a link → import the resource → attach it to this outcome. Its plan
 * then streams in the workspace and merges into the same map.
 */
import { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { parseYouTubeId } from "@/lib/learning/youtube";
import { friendlyError } from "./derive";

type Step =
  | { name: "idle" }
  | { name: "importing" }
  | { name: "attaching"; title: string; thumbnailUrl: string | null }
  | { name: "added"; title: string }
  | { name: "error"; message: string };

type ImportedResource = { id: string; title: string; thumbnailUrl: string | null };

export async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error ?? "Something went wrong. Try again.");
  return data;
}

export function AddResourceForm({
  outcomeId,
  attachedResourceIds,
  onAttached,
  placeholder = "Paste a YouTube link…",
  autoFocus,
  className,
}: {
  outcomeId: string;
  attachedResourceIds: string[];
  /** Called once the resource is attached; the host refreshes and the plan starts streaming. */
  onAttached: (attachmentId: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
}) {
  const [value, setValue] = useState("");
  const [step, setStep] = useState<Step>({ name: "idle" });
  const inputRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();
  const inputId = useId();
  const busy = step.name === "importing" || step.name === "attaching";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const input = value.trim();
    if (!input) {
      inputRef.current?.focus();
      return;
    }
    if (!parseYouTubeId(input)) {
      setStep({ name: "error", message: "That doesn't look like a YouTube link. Try pasting the full video URL." });
      return;
    }
    try {
      setStep({ name: "importing" });
      const { resource } = await postJson<{ resource: ImportedResource }>("/api/resources", { url: input });
      if (attachedResourceIds.includes(resource.id)) {
        setStep({ name: "error", message: `“${resource.title}” is already part of this outcome.` });
        return;
      }
      setStep({ name: "attaching", title: resource.title, thumbnailUrl: resource.thumbnailUrl });
      const { attachment } = await postJson<{ attachment: { id: string } }>(`/api/outcomes/${outcomeId}/attach`, { resourceId: resource.id });
      setValue("");
      setStep({ name: "added", title: resource.title });
      onAttached(attachment.id);
    } catch (err) {
      setStep({ name: "error", message: friendlyError(err) });
    }
  }

  return (
    <div className={className}>
      <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row" noValidate>
        <label className="sr-only" htmlFor={inputId}>
          Link to another resource
        </label>
        <div
          className={cn(
            "flex h-8 min-w-0 flex-1 items-center gap-2 rounded-[var(--radius-control)] border bg-paper-raised px-2.5 transition-[border-color,box-shadow] duration-200",
            "focus-within:border-living focus-within:shadow-[0_0_0_3px_color-mix(in_oklch,var(--color-living)_18%,transparent)]",
            step.name === "error" ? "border-danger/50" : "border-rule",
          )}
        >
          <Link2 className="size-3.5 shrink-0 text-ink-faint" aria-hidden />
          <input
            id={inputId}
            ref={inputRef}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (step.name === "error" || step.name === "added") setStep({ name: "idle" });
            }}
            disabled={busy}
            autoFocus={autoFocus}
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            placeholder={placeholder}
            aria-invalid={step.name === "error"}
            className="h-full min-w-0 flex-1 bg-transparent text-[0.8125rem] text-ink outline-none placeholder:text-ink-faint disabled:opacity-60"
          />
        </div>
        <Button type="submit" disabled={busy || !value.trim()} className="sm:w-auto">
          {step.name === "importing" ? "Fetching…" : step.name === "attaching" ? "Adding…" : "Add it"}
          {!busy ? <ArrowRight className="size-3.5" aria-hidden /> : null}
        </Button>
      </form>

      <div aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {step.name === "attaching" ? (
            <motion.div
              key="attaching"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-2 flex items-center gap-2"
            >
              {step.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={step.thumbnailUrl} alt="" className="aspect-video h-7 rounded object-cover ring-1 ring-rule" />
              ) : null}
              <p className="min-w-0 truncate text-[0.75rem] text-ink-soft">
                Found <span className="font-medium text-ink">{step.title}</span>. Adding it to your map…
              </p>
            </motion.div>
          ) : null}
          {step.name === "added" ? (
            <motion.p
              key="added"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-2 flex items-start gap-1.5 text-[0.75rem] text-living"
            >
              <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                <span className="font-medium">{step.title}</span> is in. Broadly is reading it now — watch your map grow.
              </span>
            </motion.p>
          ) : null}
          {step.name === "error" ? (
            <motion.p
              key="error"
              role="alert"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-2 text-[0.75rem] text-danger"
            >
              {step.message}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
