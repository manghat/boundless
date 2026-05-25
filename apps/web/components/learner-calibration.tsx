"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CALIBRATION_PROMPTS,
  applyCalibrationAnswer,
  deriveCalibrationGuidance,
  isCalibrationComplete,
  type CalibrationField,
  type CalibrationState,
} from "@/lib/calibration";

export function LearnerCalibration({
  state,
  onChange,
  primaryOutcomeLabel,
}: {
  state: CalibrationState;
  onChange: (next: CalibrationState) => void;
  primaryOutcomeLabel: string | null;
}) {
  const guidance = deriveCalibrationGuidance(state, primaryOutcomeLabel);
  const complete = isCalibrationComplete(state);

  return (
    <section className="space-y-4" aria-labelledby="calibration-title">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h2 id="calibration-title" className="text-lg font-semibold">
            Quick calibration
          </h2>
          {complete && (
            <Badge variant="outline" className="text-xs">
              Complete
            </Badge>
          )}
        </div>
        <p className="text-muted-foreground text-sm">
          Four quick questions so we can tailor what comes next. We won&apos;t treat your answers as evidence
          of what you&apos;ve learned.
        </p>
      </div>

      <div className="space-y-3">
        {CALIBRATION_PROMPTS.map((prompt) => (
          <CalibrationPromptRow
            key={prompt.field}
            field={prompt.field}
            question={prompt.question}
            options={prompt.options}
            value={state[prompt.field]}
            onSelect={(field, value) => onChange(applyCalibrationAnswer(state, field, value))}
          />
        ))}
      </div>

      {guidance && (
        <div
          aria-live="polite"
          data-testid="calibration-guidance"
          className="border-border/60 bg-muted/40 rounded-md border p-3"
        >
          <p className="text-muted-foreground mb-1 text-xs uppercase tracking-wide">
            Based on what you told us
          </p>
          <p className="text-sm leading-relaxed">{guidance}</p>
        </div>
      )}
    </section>
  );
}

function CalibrationPromptRow<TField extends CalibrationField>({
  field,
  question,
  options,
  value,
  onSelect,
}: {
  field: TField;
  question: string;
  options: ReadonlyArray<{ value: NonNullable<CalibrationState[TField]>; label: string }>;
  value: CalibrationState[TField];
  onSelect: (field: TField, value: CalibrationState[TField]) => void;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{question}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <Button
              key={option.value}
              type="button"
              size="sm"
              variant={selected ? "default" : "outline"}
              aria-pressed={selected}
              onClick={() => onSelect(field, option.value)}
            >
              {option.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
