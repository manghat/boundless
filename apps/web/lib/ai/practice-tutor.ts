import "server-only";
import { generateText, Output } from "ai";
import type { z } from "zod";
import { tutor } from "@/lib/ai/tutor";
import { nutshellJudgePrompt, practiceJudgePrompt, practiceMomentPrompt, practiceProblemPrompt } from "@/lib/ai/prompts";
import { latencySince, usageFromCall, type AiCallRecord } from "@/lib/learning/cost";
import { settleNutshellRead } from "@/lib/learning/nutshell";
import { judgement, mistakeProblem, nutshellRead, practiceProblem, teachableMoment, type PracticeProblem } from "@/lib/learning/schemas";
import type { PracticeContext, PracticeTutor } from "@/lib/learning/practice";
import { pointingHint, WORKED_TRIES, workedFault } from "@/lib/learning/spot-the-mistake";

/**
 * The model behind a Practice Session: three structured calls on the reason
 * role (problem, judgement, moment; a Nutshell has its own judge, and a Spot
 * the mistake its own problem), each reported to `record` so the route
 * can meter it against the session. `learnerContext` reads the Learner
 * Context fresh for each call that writes for the learner; the judge takes none.
 */
export function practiceTutor(record: (call: AiCallRecord) => Promise<void> | void = () => {}, learnerContext: () => Promise<string | null> = async () => null): PracticeTutor {
  async function call<T>(name: string, schema: z.ZodType<T>, prompt: string): Promise<T> {
    const startedAt = Date.now();
    const { output, usage, providerMetadata } = await generateText({
      model: tutor().model("reason"),
      output: Output.object({ schema, name }),
      providerOptions: { google: { thinkingConfig: { thinkingLevel: "low" } } },
      prompt,
    });
    await record({ model: tutor().modelId("reason"), name, latencyMs: latencySince(startedAt), ...usageFromCall({ usage, providerMetadata }) });
    return output;
  }
  /** A worked answer with its one mistake, the given plant kept word for word. One that fails the code check twice gives way to a recall problem. */
  async function setMistake(ctx: PracticeContext, current: NonNullable<PracticeContext["current"]>, context: string | null): Promise<PracticeProblem> {
    for (let tries = 0; tries < WORKED_TRIES; tries++) {
      const written = await call("mistake", mistakeProblem, practiceProblemPrompt(ctx, context));
      const problem = { ...written, plantedWrongIdea: current.plant ?? written.plantedWrongIdea, hints: [...written.hints.slice(0, 2), pointingHint(written.plantedStep)] };
      if (!workedFault(problem, ctx.openWrongIdeas)) return problem;
    }
    return call("problem", practiceProblem, practiceProblemPrompt({ ...ctx, current: { ...current, mode: "recall" } }, context));
  }
  return {
    setProblem: async (ctx) => {
      const context = await learnerContext();
      return ctx.current?.mode === "mistake" ? setMistake(ctx, ctx.current, context) : call("problem", practiceProblem, practiceProblemPrompt(ctx, context));
    },
    judge: async (ctx) => {
      if (ctx.current?.mode !== "nutshell") return call("judgement", judgement, practiceJudgePrompt(ctx));
      const facts = ctx.current.targets.map((t) => t.factId);
      return settleNutshellRead(await call("nutshell", nutshellRead, nutshellJudgePrompt(ctx)), facts);
    },
    teachableMoment: async (ctx) => call("moment", teachableMoment, practiceMomentPrompt(ctx, await learnerContext())),
  };
}
