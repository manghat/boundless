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
export function CalibrationPicker({
  value,
  onChange,
  notes,
}: {
  value: PartialCalibration;
  onChange: (next: PartialCalibration) => void;
  /** One line under a question saying why Broadly pre-filled it. */
  notes?: Partial<Record<keyof Calibration, string>>;
}) {
  return (
    <div className="grid gap-5">
      {CALIBRATION_QUESTIONS.map((q) => (
        <fieldset key={q.key} className="min-w-0">
          <legend className="mb-2 text-[0.8125rem] leading-snug font-medium">{q.question}</legend>
          {notes?.[q.key] && <p className="-mt-1 mb-2 text-[0.75rem] leading-snug text-ink-soft">{notes[q.key]}</p>}
          <div className="flex flex-wrap gap-1.5">
            {q.options.map((o) => {
              const checked = value[q.key] === o.value;
              return (
                <label
                  key={o.value}
                  className={cn(
                    "relative inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border px-2.5 text-[0.75rem] select-none",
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
                  {checked && <Check className="size-3 text-living" strokeWidth={3} aria-hidden />}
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
