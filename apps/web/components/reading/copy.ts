/**
 * Words and small vocabularies for the Reading Room. Kept in one place so the
 * voice stays consistent: warm, candid, specific, second person.
 */
import type { BloomLevel, Calibration, SegmentKind } from "@/lib/learning/schemas";

export const BLOOM: Record<BloomLevel, { label: string; blurb: string; rank: number }> = {
  remember: { label: "Recall", blurb: "Bring it back to mind without looking.", rank: 1 },
  understand: { label: "Understand", blurb: "Explain it in your own words.", rank: 2 },
  apply: { label: "Apply", blurb: "Use it on a problem you haven’t seen.", rank: 3 },
  analyze: { label: "Analyze", blurb: "Take it apart and see how the pieces relate.", rank: 4 },
  evaluate: { label: "Judge", blurb: "Weigh options and defend a choice.", rank: 5 },
  create: { label: "Create", blurb: "Make something new with it.", rank: 6 },
};

export type SegmentTone = "teach" | "show" | "frame" | "tangent" | "skippable";

export const SEGMENT_KIND: Record<SegmentKind, { label: string; tone: SegmentTone }> = {
  intro: { label: "Opening", tone: "frame" },
  concept: { label: "Explanation", tone: "teach" },
  demonstration: { label: "Demonstration", tone: "show" },
  "worked-example": { label: "Worked example", tone: "show" },
  recap: { label: "Recap", tone: "frame" },
  tangent: { label: "Tangent", tone: "tangent" },
  sponsor: { label: "Sponsor break", tone: "skippable" },
  outro: { label: "Wrap-up", tone: "frame" },
};

/**
 * Safe lookup. While the understanding streams in, `kind` can be a partial
 * string ("demon…") or, from a future model, a kind we don't know yet.
 */
export function segmentKind(kind: string | null | undefined): { label: string; tone: SegmentTone } | undefined {
  return kind && Object.hasOwn(SEGMENT_KIND, kind) ? SEGMENT_KIND[kind as SegmentKind] : undefined;
}

export const TONE_LABEL: Record<SegmentTone, string> = {
  teach: "Explanation",
  show: "Shown on screen",
  frame: "Opening, recap, wrap-up",
  tangent: "Tangent",
  skippable: "Sponsor break",
};

/** What Broadly says it's attending to while it waits for the first result. */
export const WATCHING_LINES = [
  "Watching the whole thing, start to finish…",
  "Listening for what’s explained — and what’s quietly assumed…",
  "Looking at what’s on screen: diagrams, code, demos…",
  "Noticing where the good parts are, and where they aren’t…",
  "Thinking about what you could do with this…",
];

export const CALIBRATION_QUESTIONS: {
  key: keyof Calibration;
  question: string;
  options: { value: Calibration[keyof Calibration]; label: string }[];
}[] = [
  {
    key: "familiarity",
    question: "How well do you know this already?",
    options: [
      { value: "new", label: "Brand new to me" },
      { value: "heard-of-it", label: "I’ve heard of it" },
      { value: "used-it", label: "I’ve used it" },
      { value: "teach-it", label: "I could teach it" },
    ],
  },
  {
    key: "intent",
    question: "What’s pulling you toward it?",
    options: [
      { value: "curious", label: "Curiosity" },
      { value: "for-work", label: "Something for work" },
      { value: "build-something", label: "A thing I want to build" },
      { value: "teach-others", label: "Teaching others" },
    ],
  },
  {
    key: "path",
    question: "How do you like to learn?",
    options: [
      { value: "just-the-essentials", label: "Just the essentials" },
      { value: "thorough", label: "Thorough — take me deep" },
      { value: "hands-on", label: "Hands-on — let me try things" },
    ],
  },
];

/** A friendly line for a failed stream; the server's own message wins when it sent one. */
export function friendlyStreamError(err: Error | undefined): string {
  const raw = err?.message?.trim();
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as { error?: unknown };
      if (typeof parsed.error === "string" && parsed.error) return parsed.error;
    } catch {
      /* not JSON — fall through */
    }
  }
  return "Sometimes a long video or a hiccup in the connection gets in the way. Nothing you’ve done is lost.";
}
