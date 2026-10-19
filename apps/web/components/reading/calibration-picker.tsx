"use client";
import { Check } from "lucide-react";
import type { Calibration } from "@/lib/learning/schemas";
import { cn } from "@/lib/cn";
import { CALIBRATION_QUESTIONS } from "./copy";

export type PartialCalibration = Partial<Calibration>;

/**
 * Three quick taps. Native radios in pill form: arrow keys move within a
 * question, and the checked pill carries a tick, not just a tint.
 */
export function CalibrationPicker({ value, onChange }: { value: PartialCalibration; onChange: (next: PartialCalibration) => void }) {
  return (
    <div className="grid gap-9 md:grid-cols-3 md:gap-8">
      {CALIBRATION_QUESTIONS.map((q) => (
        <fieldset key={q.key} className="min-w-0">
          <legend className="display mb-4 text-[1.1875rem] leading-snug font-medium">{q.question}</legend>
          <div className="flex flex-wrap gap-2">
            {q.options.map((o) => {
              const checked = value[q.key] === o.value;
              return (
                <label
                  key={o.value}
                  className={cn(
                    "relative inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-[0.875rem] select-none",
                    "transition-[background,border-color,color,transform] duration-200 ease-[var(--ease-out-soft)] active:scale-[0.97]",
                    checked ? "border-living bg-living-wash text-ink" : "border-rule bg-paper-raised text-ink-soft hover:border-ink-faint hover:text-ink",
                    "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-living has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-paper",
                  )}
                >
                  <input
                    type="radio"
                    name={`cal-${q.key}`}
                    value={o.value}
                    checked={checked}
                    onChange={() => onChange({ ...value, [q.key]: o.value })}
                    className="sr-only"
                  />
                  {checked && <Check className="size-3.5 text-living" strokeWidth={3} aria-hidden />}
                  {o.label}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

export function isCalibrated(c: PartialCalibration): c is Calibration {
  return Boolean(c.familiarity && c.intent && c.path);
}
