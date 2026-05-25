export type FamiliarityAnswer = "new" | "some" | "strong";
export type IntendedUseAnswer = "career" | "curiosity" | "project";
export type PreferredPathAnswer = "overview" | "deep-dive" | "hands-on";
export type PriorApplicationAnswer = "none" | "some" | "extensive";

export interface CalibrationState {
  readonly familiarity: FamiliarityAnswer | null;
  readonly intendedUse: IntendedUseAnswer | null;
  readonly preferredPath: PreferredPathAnswer | null;
  readonly priorApplication: PriorApplicationAnswer | null;
}

export const EMPTY_CALIBRATION: CalibrationState = {
  familiarity: null,
  intendedUse: null,
  preferredPath: null,
  priorApplication: null,
};

export type CalibrationField = keyof CalibrationState;

export function applyCalibrationAnswer<TField extends CalibrationField>(
  state: CalibrationState,
  field: TField,
  value: CalibrationState[TField],
): CalibrationState {
  return { ...state, [field]: value };
}

export function isCalibrationComplete(state: CalibrationState): boolean {
  return (
    state.familiarity !== null &&
    state.intendedUse !== null &&
    state.preferredPath !== null &&
    state.priorApplication !== null
  );
}

export interface CalibrationPromptOption<TValue extends string> {
  readonly value: TValue;
  readonly label: string;
}

export interface CalibrationPrompt<TField extends CalibrationField> {
  readonly field: TField;
  readonly question: string;
  readonly options: readonly CalibrationPromptOption<NonNullable<CalibrationState[TField]>>[];
}

export const CALIBRATION_PROMPTS: readonly [
  CalibrationPrompt<"familiarity">,
  CalibrationPrompt<"intendedUse">,
  CalibrationPrompt<"preferredPath">,
  CalibrationPrompt<"priorApplication">,
] = [
  {
    field: "familiarity",
    question: "How familiar are you with this outcome already?",
    options: [
      { value: "new", label: "New to me" },
      { value: "some", label: "Some background" },
      { value: "strong", label: "Strong background" },
    ],
  },
  {
    field: "intendedUse",
    question: "What are you hoping to use this for?",
    options: [
      { value: "career", label: "Career growth" },
      { value: "curiosity", label: "Curiosity" },
      { value: "project", label: "A specific project" },
    ],
  },
  {
    field: "preferredPath",
    question: "How would you like to work through it?",
    options: [
      { value: "overview", label: "Quick overview" },
      { value: "deep-dive", label: "Deep dive" },
      { value: "hands-on", label: "Hands-on build" },
    ],
  },
  {
    field: "priorApplication",
    question: "Have you applied this before?",
    options: [
      { value: "none", label: "Not yet" },
      { value: "some", label: "A little" },
      { value: "extensive", label: "Often" },
    ],
  },
];

/**
 * Derive the learner-visible guidance string from calibration answers and
 * the selected Primary Learning Outcome label. Pure function so the test
 * suite can pin exact text per combination of answers.
 *
 * Calibration is *guidance context* only — it must never feed into
 * Learning Evidence or Demonstrated Progress.
 */
export function deriveCalibrationGuidance(
  state: CalibrationState,
  primaryOutcomeLabel: string | null,
): string | null {
  if (!primaryOutcomeLabel) return null;

  const segments: string[] = [];

  if (state.familiarity === "new") {
    segments.push(`We'll start from the foundations of "${primaryOutcomeLabel}" and build up.`);
  } else if (state.familiarity === "some") {
    segments.push(`We'll connect new ideas to what you already know about "${primaryOutcomeLabel}".`);
  } else if (state.familiarity === "strong") {
    segments.push(`We'll focus on the parts of "${primaryOutcomeLabel}" that extend what you already know.`);
  }

  if (state.preferredPath === "overview") {
    segments.push("Recommending shorter segments and skipping repetition.");
  } else if (state.preferredPath === "deep-dive") {
    segments.push("Recommending full segments with deeper context.");
  } else if (state.preferredPath === "hands-on") {
    segments.push("Leaning into evidence prompts that have you build something.");
  }

  if (state.intendedUse === "project") {
    segments.push("Tying examples to a concrete project where possible.");
  } else if (state.intendedUse === "career") {
    segments.push("Highlighting how this connects to broader career skills.");
  }

  if (state.priorApplication === "extensive") {
    segments.push("Skipping introductory framing — you've used this in practice before.");
  } else if (state.priorApplication === "none") {
    segments.push("Including a worked example before any evidence prompts.");
  }

  if (segments.length === 0) return null;
  return segments.join(" ");
}
