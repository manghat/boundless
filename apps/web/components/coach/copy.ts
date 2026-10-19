/**
 * Every string the coach says lives here, so the tone can be tuned in one place.
 * Warm, candid, specific, second person. Never grades.
 */
import type { Challenge, ProgressState } from "@/lib/learning/schemas";

type Kind = Challenge["kind"];

export const KIND_LABEL: Record<Kind, string> = {
  "explain-back": "Explain it back",
  apply: "Put it to work",
  create: "Make something",
  critique: "Take a critical look",
};

/** The coach's first words — shown, not sent to the model. */
export const OPENING: Record<Kind, string> = {
  "explain-back": "Pretend I haven't seen the video. Start anywhere — rough is perfect, and I'll follow your lead.",
  apply: "Pick a case and work through it out loud. I'm not looking for the right answer, just how you think.",
  create: "Put down a first draft here. It doesn't need to be tidy — we'll sharpen it together.",
  critique: "Tell me what you'd push back on, and why. Opinions welcome — they show me what you really understood.",
};

export const PLACEHOLDER: Record<Kind, string> = {
  "explain-back": "Say it the way you'd tell a friend…",
  apply: "Walk me through what you'd do…",
  create: "Share a first draft…",
  critique: "What would you change, and why?",
};

export type Starter = { label: string; fill?: string; send?: string };

export const STARTERS: Record<Kind, Starter[]> = {
  "explain-back": [
    { label: "Let me try explaining it", fill: "Here's how I'd explain it: " },
    { label: "I'm not sure where to start", send: "I'm not sure where to start — could you give me a nudge?" },
  ],
  apply: [
    { label: "I'll start with an example", fill: "Say I'm working with… " },
    { label: "I'm not sure where to start", send: "I'm not sure where to start — could you give me a nudge?" },
  ],
  create: [
    { label: "Here's a rough first draft", fill: "Rough draft: " },
    { label: "I'm not sure where to start", send: "I'm not sure where to start — could you give me a nudge?" },
  ],
  critique: [
    { label: "Here's what bugs me", fill: "What I'd push back on: " },
    { label: "I'm not sure where to start", send: "I'm not sure where to start — could you give me a nudge?" },
  ],
};

export const STATE_LABEL: Record<ProgressState, string> = {
  "not-yet": "Not yet",
  "in-view": "In view",
  engaged: "Engaged",
  demonstrated: "Demonstrated",
};

export const STRENGTH_LABEL = { emerging: "Emerging", solid: "Solid", strong: "Strong" } as const;
export const RUBRIC_LABEL = { shown: "Shown", partly: "Partly there", "not-yet": "Not yet" } as const;

/** What the evidence reader says while it works, before the headline lands. */
export const READING_STAGES = [
  "Reading what you wrote…",
  "Looking for your own words…",
  "Weighing it against what strong evidence tends to show…",
  "Finding the part I'd point at…",
];
