import "server-only";
import type { z } from "zod";
import { harnessGradePrompt, harnessPersonaPrompt } from "@/lib/ai/prompts";
import { structuredCall } from "@/lib/ai/structured-call";
import type { AiCallRecord } from "@/lib/learning/cost";
import { personaCheckReply, personaContrastReply, personaEdgeReply, personaGoalReply, personaHunchReply, sessionGrade, type SessionGrade } from "@/lib/learning/schemas";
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

/** A persona model answering whatever the page asks, in character. */
export function personaLearner(persona: Persona, outcome: Outcome, record: (c: AiCallRecord) => void): Learner {
  return {
    async respond(ask): Promise<LearnerReply> {
      const prompt = harnessPersonaPrompt(persona, outcome, ask);
      switch (ask.kind) {
        case "edge": {
          const r = await call("edge-reply", personaEdgeReply, prompt, "low", record);
          const choice = r.choice === null || r.choice < 1 || r.choice > ask.options.length ? null : r.choice - 1;
          return { kind: "edge", choice, thinking: r.thinking };
        }
        case "hunch":
          return { kind: "hunch", ...(await call("hunch-reply", personaHunchReply, prompt, "low", record)) };
        case "check":
          return { kind: "check", ...(await call("check-reply", personaCheckReply, prompt, "low", record)) };
        case "contrast":
          return { kind: "contrast", ...(await call("contrast-reply", personaContrastReply, prompt, "low", record)) };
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
