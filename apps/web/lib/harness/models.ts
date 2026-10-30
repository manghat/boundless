import "server-only";
import type { z } from "zod";
import { harnessGradePrompt, harnessPersonaPrompt, harnessStepReviewPrompt } from "@/lib/ai/prompts";
import { structuredCall } from "@/lib/ai/structured-call";
import type { AiCallRecord } from "@/lib/learning/cost";
import { personaCheckReply, personaContrastReply, personaEdgeReply, personaGoalReply, personaHunchReply, personaOpenReply, personaOwnWordsReply, sessionGrade, stepReview, type SessionGrade, type StepReview } from "@/lib/learning/schemas";
import type { Outcome, Persona } from "./cases";
import type { Learner, LearnerReply } from "./play";

/**
 * The evaluation harness's own model calls: a persona playing the learner and
 * a grader scoring the session. Both on the reason role, reported to `record`
 * so their cost is kept apart from the tutor's.
 */
async function call<T>(name: string, schema: z.ZodType<T>, prompt: string, thinking: "low" | "medium", record: (c: AiCallRecord) => void): Promise<T> {
  return structuredCall({ name, schema, prompt, thinking, record }).catch((e: unknown) => {
    throw new Error(`harness ${name} call: ${e instanceof Error ? e.message : String(e)}`);
  });
}

/** A persona's 1-based choice as the page's 0-based pick; out of range is "I don't know". */
const picked = (choice: number | null, options: string[]) => (choice === null || choice < 1 || choice > options.length ? null : choice - 1);

/** A persona model answering whatever the page asks, in character. */
export function personaLearner(persona: Persona, outcome: Outcome, record: (c: AiCallRecord) => void): Learner {
  return {
    async respond(ask): Promise<LearnerReply> {
      const prompt = harnessPersonaPrompt(persona, outcome, ask);
      switch (ask.kind) {
        case "edge": {
          const r = await call("edge-reply", personaEdgeReply, prompt, "low", record);
          return { kind: "edge", choice: picked(r.choice, ask.options), thinking: r.thinking };
        }
        case "hunch": {
          if (!ask.options) return { kind: "hunch", ...(await call("hunch-reply", personaOpenReply, prompt, "low", record)) };
          const r = await call("hunch-reply", personaHunchReply, prompt, "low", record);
          return { kind: "hunch", text: r.thinking, pick: picked(r.choice, ask.options), control: r.control };
        }
        case "check": {
          if (!ask.options) return { kind: "check", ...(await call("check-reply", personaOwnWordsReply, prompt, "low", record)) };
          const r = await call("check-reply", personaCheckReply, prompt, "low", record);
          return { kind: "check", answer: "", dontKnow: r.choice === null, thinking: r.thinking, gut: r.gut, pick: picked(r.choice, ask.options), control: r.control };
        }
        case "contrast": {
          if (!ask.options) return { kind: "contrast", ...(await call("contrast-reply", personaOpenReply, prompt, "low", record)) };
          const r = await call("contrast-reply", personaContrastReply, prompt, "low", record);
          return { kind: "contrast", text: "", thinking: r.thinking, pick: picked(r.choice, ask.options), control: r.control };
        }
        case "goal":
          return { kind: "goal", ...(await call("goal-reply", personaGoalReply, prompt, "low", record)) };
      }
    },
  };
}

/** The grader: reads the whole session, Broadly's hidden calls included, and scores it on the rubric. */
export function gradeSession(input: { transcript: string; persona: Persona; outcome: Outcome }, record: (c: AiCallRecord) => void): Promise<SessionGrade> {
  return call("grade", sessionGrade, harnessGradePrompt(input), "medium", record);
}

/** The wording judge and option grader on one step (`step`: the transcript through it, Broadly's private notes included). */
export function reviewStep(input: Parameters<typeof harnessStepReviewPrompt>[0], record: (c: AiCallRecord) => void): Promise<StepReview> {
  return call("step-review", stepReview, harnessStepReviewPrompt(input), "low", record);
}
