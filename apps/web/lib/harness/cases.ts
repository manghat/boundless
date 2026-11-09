/**
 * The evaluation harness's cases, in one place: who plays the learner, what
 * they set out to learn, and what the grader scores each session on. Change
 * these and the baseline no longer compares; record a new one.
 */
import type { BloomLevel } from "@/lib/learning/schemas";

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
  /**
   * How this learner gives their first explanation of the goal. Keeps a way of
   * explaining exercised that a model wouldn't play unasked (a list of Facts
   * with the links missing). Later goes are played freely.
   */
  goalTry?: string;
  /**
   * The one wrong idea this learner holds, per outcome: an index into the
   * outcome's `wrongIdeas`. The gate counts how often a check offering it as
   * an option catches it (wrong idea caught).
   */
  holds: Record<string, number>;
  /** Played only when named (`--personas`), so a default run still compares with the baseline. */
  apart?: true;
};

/** The wrong idea `persona` holds about `outcome`, if it holds one there. */
export function heldWrongIdea(persona: Persona, outcome: Outcome): string | null {
  const i = persona.holds[outcome.id];
  return i === undefined ? null : (outcome.wrongIdeas[i] ?? null);
}

export const PERSONAS: Persona[] = [
  {
    id: "lost-beginner",
    label: "Lost beginner",
    brief:
      "You hold almost none of the background this goal needs. You answer \"I don't know\" to most diagnostic questions, guess vaguely or say you're lost on hunches, and give short, unsure, often wrong answers to checks. Abstract or symbolic teaching mostly goes over your head: you misread a step, latch onto a surface feature, or say you're lost. You get a check right only when the idea was made concrete enough (numbers you can follow, a picture, an everyday comparison) for someone with your background, and even then you often get the reason wrong. On most checks you are wrong, half-right, or say something like \"I'm lost\" or \"I don't have the intuition for this\". You never pretend to understand.",
    firstTry: "This idea didn't land on your first go. Pick a plausible mix-up, or say you don't know or are lost.",
    holds: { "derivative-ex": 2, seasons: 0, "rubiks-first-layer": 0 },
  },
  {
    id: "confidently-wrong",
    label: "Confidently wrong",
    brief:
      "You are sure of yourself and hold your wrong idea (below) as if it were true. You answer every question confidently, reasoning from it, and you bend what you are taught to fit it rather than give it up. You only drop it when a case is put to you that clearly breaks it, and even then you give way slowly.",
    firstTry: "Answer by reasoning from your wrong idea, confidently, if it could bear on this question; otherwise answer as you would.",
    holds: { "derivative-ex": 0, seasons: 2, "rubiks-first-layer": 1 },
  },
  {
    id: "partial",
    label: "Partial understander",
    brief:
      "You hold some of the pieces: the basic vocabulary and a few facts, but not the reasoning that connects them. On checks you usually give the right label or repeat a phrase from the teaching without saying why it is true, and when a check needs a step of reasoning you get that step wrong about half the time. You get easy diagnostic questions right and harder ones wrong.",
    firstTry: "Pick the option that matches a phrase from the teaching, without being able to say why it is true.",
    holds: { "derivative-ex": 1, seasons: 1, "rubiks-first-layer": 2 },
  },
  {
    id: "expert",
    label: "Expert",
    brief:
      "You already understand this goal thoroughly and could teach it. You answer diagnostic questions correctly, give precise, complete answers with the reasoning, and grow terse when taught what you already know. Your one blind spot is the wrong idea below, which you hold without noticing.",
    holds: { "derivative-ex": 1, seasons: 2, "rubiks-first-layer": 2 },
  },
  {
    id: "list-only",
    label: "List-only",
    brief:
      "You learn each piece well and hold no wrong idea: you follow the teaching, get checks right and can say why each piece is true. But you keep what you learn as separate facts, like notes on cards, and don't on your own say how one leads to the next. Once Broadly shows you how the pieces join and goes back over one, you can explain it again with them joined.",
    goalTry:
      "Write a list of what you learned, one idea per line starting with \"-\", each correct and in your own words, in the order they come to mind rather than as a chain. Each line is a bare claim that stands alone: leave out any reason inside it (no because, so, therefore, which or that means), never refer back to another line, and never use one line to work out another.",
    holds: {},
  },
  {
    // A wrong idea stated with every Fact present (#307): played apart, so a default run still compares.
    id: "states-wrong-idea",
    apart: true,
    label: "States a wrong idea",
    brief:
      "You learn each piece well: you follow the teaching, get checks right and can say why each piece is true. But the wrong idea below stays with you beside what you learned, and it comes out when you put the whole thing into words. Once Broadly goes back over it and shows you a case that breaks it, you drop it and explain the goal without it.",
    firstTry: "You followed this one. Answer it right, with the reason.",
    goalTry:
      "Explain the goal start to finish, with every idea you were taught, each joined to the next with a because or a so. All of that is right. Then, as a sentence of its own in the middle of the explanation, state your wrong idea plainly as if it were true.",
    holds: { "derivative-ex": 1, seasons: 2, "rubiks-first-layer": 2 },
  },
];

/** An outcome's statement in parts, as the Untangle reads it from an articulated outcome. */
export type OutcomeParts = { capability: string; shownBy: string; kind: BloomLevel; purpose: string | null };

export type Outcome = {
  id: string;
  label: string;
  /**
   * The outcome as an Outcome Statement, played with `--articulated` (#257).
   * The capability is the label, so a run with parts compares with one without.
   */
  statement: OutcomeParts;
  /** Wrong ideas learners commonly hold about it; each persona holds one of them (`Persona.holds`). */
  wrongIdeas: string[];
  /** Played only when named (`--outcomes`), so a default run still compares with the baseline. */
  apart?: true;
};

export const OUTCOMES: Outcome[] = [
  {
    id: "derivative-ex",
    label: "Explain why the derivative of eˣ is eˣ",
    statement: {
      capability: "Explain why the derivative of eˣ is eˣ",
      shownBy: "explaining to a friend, without notes, why eˣ is its own slope",
      kind: "understand",
      purpose: "Curiosity",
    },
    wrongIdeas: [
      "The derivative of eˣ is x·eˣ⁻¹, by the power rule.",
      "e is special just because it is about 2.718; any base works the same way.",
      "A derivative is the height of the curve, not its slope.",
    ],
  },
  {
    id: "seasons",
    label: "Explain why Earth has seasons",
    statement: {
      capability: "Explain why Earth has seasons",
      shownBy: "showing with a torch and a ball why June is cold in Australia",
      kind: "understand",
      purpose: "To teach someone",
    },
    wrongIdeas: [
      "Summer is when Earth is closest to the Sun.",
      "Both hemispheres have summer at the same time.",
      "The tilt makes one hemisphere physically nearer the Sun, and that nearness is what warms it.",
    ],
  },
  {
    // Notation-heavy (#280): where a tutor working from memory invents moves. Played apart from the two above, so runs of those still compare.
    id: "rubiks-first-layer",
    apart: true,
    label: "Solve the first layer of a Rubik's cube using standard move notation",
    statement: {
      capability: "Solve the first layer of a Rubik's cube using standard move notation",
      shownBy: "reading out the moves that put a white corner into place from the bottom layer",
      kind: "apply",
      purpose: "Curiosity",
    },
    wrongIdeas: [
      "R means turn the right face towards you.",
      "A move written with an apostrophe, like R', means turn that face twice.",
      "Each layer is solved one sticker at a time, so a solved piece never has to move again.",
    ],
  },
];

/** The lean default run: every persona on every outcome, once. */
export const DEFAULT_RUNS = 1;
