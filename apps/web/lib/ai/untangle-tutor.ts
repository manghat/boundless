import "server-only";
import { generateText, Output } from "ai";
import type { z } from "zod";
import { tutor } from "@/lib/ai/tutor";
import { untangleContrastPrompt, untangleEdgePrompt, untangleFactCheckPrompt, untangleGoalPrompt, untangleJudgePrompt, untangleMomentPrompt, untanglePlanPrompt, untangleRereadPrompt, untangleTeachPrompt } from "@/lib/ai/prompts";
import { usageFromCall, type AiCallRecord } from "@/lib/learning/cost";
import { applyFactCheck } from "@/lib/learning/fact-check";
import { contrastRead, edgePlan, factCheck, goalRead, judgement, plannedRoute, teachableMoment, teaching, untangleJudgement } from "@/lib/learning/schemas";
import type { UntangleTutor } from "@/lib/learning/untangle";

/**
 * The model behind an Untangle: structured calls on the reason role. Each is
 * named (edge, route, factcheck, teaching, judgement, contrast, reread, goal, moment) and reported to `record`
 * so the route can meter it against the session. A planned Route is fact-checked in a
 * second call before it is returned; if that check fails, the Route stands as planned.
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
    planRoute: async (ctx) => {
      const { stops } = await call("route", plannedRoute, untanglePlanPrompt(ctx));
      try {
        return applyFactCheck(stops, await call("factcheck", factCheck, untangleFactCheckPrompt(ctx.goal, stops)));
      } catch (err) {
        console.warn("Route fact-check failed; keeping the Route as planned", err);
        return stops;
      }
    },
    teachStep: (ctx) => call("teaching", teaching, untangleTeachPrompt(ctx)),
    judge: (ctx) => call("judgement", untangleJudgement, untangleJudgePrompt(ctx)),
    readContrast: (ctx) => call("contrast", contrastRead, untangleContrastPrompt(ctx)),
    reread: (ctx) => call("reread", judgement, untangleRereadPrompt(ctx)),
    readGoal: (ctx) => call("goal", goalRead, untangleGoalPrompt(ctx)),
    teachableMoment: (ctx) => call("moment", teachableMoment, untangleMomentPrompt(ctx)),
  };
}
