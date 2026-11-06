import "server-only";
import { generateText, Output } from "ai";
import type { z } from "zod";
import { tutor } from "@/lib/ai/tutor";
import { nutshellJudgePrompt, practiceJudgePrompt, practiceMomentPrompt, practiceProblemPrompt } from "@/lib/ai/prompts";
import { latencySince, usageFromCall, type AiCallRecord } from "@/lib/learning/cost";
import { settleNutshellRead } from "@/lib/learning/nutshell";
import { judgement, nutshellRead, practiceProblem, teachableMoment } from "@/lib/learning/schemas";
import type { PracticeTutor } from "@/lib/learning/practice";

/**
 * The model behind a Practice Session: three structured calls on the reason
 * role (problem, judgement, moment; a Nutshell has its own judge), each reported to `record` so the route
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
  return {
    setProblem: async (ctx) => call("problem", practiceProblem, practiceProblemPrompt(ctx, await learnerContext())),
    judge: async (ctx) => {
      if (ctx.current?.mode !== "nutshell") return call("judgement", judgement, practiceJudgePrompt(ctx));
      const facts = ctx.current.targets.map((t) => t.factId);
      return settleNutshellRead(await call("nutshell", nutshellRead, nutshellJudgePrompt(ctx)), facts);
    },
    teachableMoment: async (ctx) => call("moment", teachableMoment, practiceMomentPrompt(ctx, await learnerContext())),
  };
}
