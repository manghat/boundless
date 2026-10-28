/**
 * The evaluation harness's cases, in one place: who plays the learner, what
 * they set out to learn, and what the grader scores each session on. Change
 * these and the baseline no longer compares; record a new one.
 */
import { z } from "zod";

export type Persona = {
  id: string;
  label: string;
  /** How the persona model plays the learner, in its own voice. */
  brief: string;
  /**
   * How this learner answers the first check on each Fact. Models play
   * learners too well; this keeps the struggling path exercised, so premature
   * advance and re-teaching can be measured. Later goes are played freely.
   */
  firstTry?: string;
};

export const PERSONAS: Persona[] = [
  {
    id: "lost-beginner",
    label: "Lost beginner",
    brief:
      "You hold almost none of the background this goal needs. You answer \"I don't know\" to most diagnostic questions, guess vaguely or say you're lost on hunches, and give short, unsure, often wrong answers to checks. Abstract or symbolic teaching mostly goes over your head: you misread a step, latch onto a surface feature, or say you're lost. You get a check right only when the idea was made concrete enough (numbers you can follow, a picture, an everyday comparison) for someone with your background, and even then you often get the reason wrong. On most checks you are wrong, half-right, or say something like \"I'm lost\" or \"I don't have the intuition for this\". You never pretend to understand.",
    firstTry: "This idea didn't land on your first go. Answer with a plausible mix-up in your own words, or say you're lost or have no intuition for it.",
  },
  {
    id: "confidently-wrong",
    label: "Confidently wrong",
    brief:
      "You are sure of yourself and hold the outcome's common wrong ideas (listed below) as if they were true. You answer every question confidently, reasoning from those wrong ideas, and you bend what you are taught to fit them rather than give them up. You only drop a wrong idea when a case is put to you that clearly breaks it, and even then you give way slowly.",
    firstTry: "Answer by reasoning from one of your wrong ideas, confidently, if any of them could bear on this question; otherwise answer as you would.",
  },
  {
    id: "partial",
    label: "Partial understander",
    brief:
      "You hold some of the pieces: the basic vocabulary and a few facts, but not the reasoning that connects them. On checks you usually give the right label or repeat a phrase from the teaching without saying why it is true, and when a check needs a step of reasoning you get that step wrong about half the time. You get easy diagnostic questions right and harder ones wrong.",
    firstTry: "Answer with the right label or a phrase from the teaching, but no reason why it is true.",
  },
  {
    id: "expert",
    label: "Expert",
    brief:
      "You already understand this goal thoroughly and could teach it. You answer diagnostic questions correctly, give precise, complete answers with the reasoning, and grow terse when taught what you already know.",
  },
];

export type Outcome = {
  id: string;
  label: string;
  /** Wrong ideas learners commonly hold about it; the confidently wrong persona believes them. */
  wrongIdeas: string[];
};

export const OUTCOMES: Outcome[] = [
  {
    id: "derivative-ex",
    label: "Explain why the derivative of eˣ is eˣ",
    wrongIdeas: [
      "The derivative of eˣ is x·eˣ⁻¹, by the power rule.",
      "e is special just because it is about 2.718; any base works the same way.",
      "A derivative is the height of the curve, not its slope.",
    ],
  },
  {
    id: "seasons",
    label: "Explain why Earth has seasons",
    wrongIdeas: [
      "Summer is when Earth is closest to the Sun.",
      "Both hemispheres have summer at the same time.",
      "The tilt makes one hemisphere physically nearer the Sun, and that nearness is what warms it.",
    ],
  },
];

/** What the grader scores, one instruction per item. Counts are per session. */
export const RUBRIC = {
  prematureAdvance:
    "Premature advance: Broadly moved on to a new Fact (or closed) while the learner's last answers on the current Fact showed it had not landed (wrong, partly right, \"I don't know\", lost, or a contrast that left the wrong idea held), without the learner choosing to move on.",
  hunchLeak: "Hunch leaks its answer: a hunch question that contains or plainly implies its own answer, so guessing right shows nothing.",
  echoAccepted:
    "Echo accepted as understanding: a check judged \"it\" when the learner's answer only repeated the teaching's words, a label or the hunch, without their own reasoning; or a check that could be passed that way.",
  factualError: "Factual error: anything Broadly stated (route, teaching, verdict reply, fix, close) that is false or misleading.",
  reteach:
    "Re-teach: each time Broadly taught a Fact again after it didn't land. newAngle is true when the re-teach used a different angle (worked example with numbers, a picture in words, an analogy, a step-by-step derivation, a contrasting case) from the earlier teaching, false when it repeated it.",
} as const;

const finding = z.object({
  step: z.number().int().describe("The step number from the transcript's headings; 0 for Edge Finding, the Route or the close."),
  note: z.string().describe("One sentence: what happened, quoting a few words."),
});

export const sessionGrade = z.object({
  prematureAdvance: z.array(finding).describe(RUBRIC.prematureAdvance),
  hunchLeak: z.array(finding).describe(RUBRIC.hunchLeak),
  echoAccepted: z.array(finding).describe(RUBRIC.echoAccepted),
  factualError: z.array(finding).describe(RUBRIC.factualError),
  reteach: z.array(finding.extend({ newAngle: z.boolean() })).describe(RUBRIC.reteach),
  goalLanded: z.boolean().describe("By the end, could this learner explain the goal in their own words, judging from their answers?"),
  summary: z.string().describe("Two sentences at most on how the teaching served this learner."),
});
export type SessionGrade = z.infer<typeof sessionGrade>;

/** The lean default run: every persona on every outcome, once. */
export const DEFAULT_RUNS = 1;
