"use client";
import { cn } from "@/lib/cn";

/** A small, labelled on/off switch. The label is the accessible name. */
export function Switch({
  checked,
  onChange,
  label,
  hint,
  className,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  hint?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn("group flex w-full items-start gap-3 rounded-lg py-1 text-left", className)}
    >
      <span
        aria-hidden
        className={cn(
          "relative mt-0.5 h-5 w-9 shrink-0 rounded-full border transition-colors duration-200",
          checked ? "border-living bg-living" : "border-rule bg-paper-sunk group-hover:border-ink-faint",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-3.5 rounded-full bg-paper-raised shadow-sm transition-transform duration-200 ease-[var(--ease-spring)]",
            checked && "translate-x-4",
          )}
        />
      </span>
      <span className="min-w-0">
        <span className="block text-[0.8125rem] font-medium text-ink">{label}</span>
        {hint && <span className="block text-[0.75rem] leading-snug text-ink-soft">{hint}</span>}
      </span>
    </button>
  );
}
