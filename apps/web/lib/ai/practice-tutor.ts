import "server-only";
import { generateText, Output } from "ai";
import type { z } from "zod";
import { tutor } from "@/lib/ai/tutor";
import { practiceJudgePrompt, practiceMomentPrompt, practiceProblemPrompt } from "@/lib/ai/prompts";
import { latencySince, usageFromCall, type AiCallRecord } from "@/lib/learning/cost";
import { judgement, practiceProblem, teachableMoment } from "@/lib/learning/schemas";
import type { PracticeTutor } from "@/lib/learning/practice";

/**
 * The model behind a Practice Session: three structured calls on the reason
 * role (problem, judgement, moment), each reported to `record` so the route
 * can meter it against the session.
 */
export function practiceTutor(record: (call: AiCallRecord) => Promise<void> | void = () => {}): PracticeTutor {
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
    setProblem: (ctx) => call("problem", practiceProblem, practiceProblemPrompt(ctx)),
    judge: (ctx) => call("judgement", judgement, practiceJudgePrompt(ctx)),
    teachableMoment: (ctx) => call("moment", teachableMoment, practiceMomentPrompt(ctx)),
  };
}
