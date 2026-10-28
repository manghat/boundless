import "server-only";
import { generateText, Output } from "ai";
import type { z } from "zod";
import { tutor } from "@/lib/ai/tutor";
import { untangleContrastPrompt, untangleEdgePrompt, untangleJudgePrompt, untangleMomentPrompt, untanglePlanPrompt, untangleRereadPrompt, untangleTeachPrompt } from "@/lib/ai/prompts";
import { usageFromCall, type AiCallRecord } from "@/lib/learning/cost";
import { contrastRead, edgePlan, judgement, plannedRoute, teachableMoment, teaching } from "@/lib/learning/schemas";
import type { UntangleTutor } from "@/lib/learning/untangle";

/**
 * The model behind an Untangle: structured calls on the reason role. Each is
 * named (edge, route, teaching, judgement, contrast, reread, moment) and reported to `record`
 * so the route can meter it against the session.
 */
export function untangleTutor(record: (call: AiCallRecord) => Promise<void> | void = () => {}): UntangleTutor {
  async function call<T>(name: string, schema: z.ZodType<T>, prompt: string): Promise<T> {
    const { output, usage, providerMetadata } = await generateText({
      model: tutor().model("reason"),
      output: Output.object({ schema, name }),
      providerOptions: { google: { thinkingConfig: { thinkingLevel: "low" } } },
      prompt,
    });
    await record({ model: tutor().modelId("reason"), ...usageFromCall({ usage, providerMetadata }) });
    return output;
  }
  return {
    findEdge: async (ctx) => (await call("edge", edgePlan, untangleEdgePrompt(ctx))).parts,
    planRoute: async (ctx) => (await call("route", plannedRoute, untanglePlanPrompt(ctx))).stops,
    teachStep: (ctx) => call("teaching", teaching, untangleTeachPrompt(ctx)),
    judge: (ctx) => call("judgement", judgement, untangleJudgePrompt(ctx)),
    readContrast: (ctx) => call("contrast", contrastRead, untangleContrastPrompt(ctx)),
    reread: (ctx) => call("reread", judgement, untangleRereadPrompt(ctx)),
    teachableMoment: (ctx) => call("moment", teachableMoment, untangleMomentPrompt(ctx)),
  };
}
