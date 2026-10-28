import "server-only";
import { structuredCall } from "@/lib/ai/structured-call";
import type { z } from "zod";
import {
  untangleContrastPrompt,
  untangleEdgePrompt,
  untangleFactCheckPrompt,
  untangleFoundationPrompt,
  untangleGoalPrompt,
  untangleJudgePrompt,
  untangleMomentPrompt,
  untanglePlanPrompt,
  untangleRereadPrompt,
  untangleTeachingCheckPrompt,
  untangleTeachPrompt,
} from "@/lib/ai/prompts";
import type { AiCallRecord } from "@/lib/learning/cost";
import { applyFactCheck, applyTeachingCheck } from "@/lib/learning/fact-check";
import { contrastRead, edgePlan, factCheck, goalRead, judgement, plannedFoundation, plannedRoute, teachableMoment, teaching, teachingCheck, untangleJudgement } from "@/lib/learning/schemas";
import type { UntangleTutor } from "@/lib/learning/untangle";

/**
 * The model behind an Untangle: structured calls on the reason role. Each is
 * named (edge, route, foundation, factcheck, teaching, teachingcheck, judgement, contrast, reread, goal, moment) and reported to `record`
 * so the route can meter it against the session. A planned Route is fact-checked in a
 * second call before it is returned; if that check fails, the Route stands as planned.
 * Every teaching, first or re-teach, is fact-checked the same way before it is shown.
 */
export function untangleTutor(record: (call: AiCallRecord) => Promise<void> | void = () => {}): UntangleTutor {
  const call = <T,>(name: string, schema: z.ZodType<T>, prompt: string): Promise<T> => structuredCall({ name, schema, prompt, record });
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
    planFoundation: async (ctx) => {
      const { stop } = await call("foundation", plannedFoundation, untangleFoundationPrompt(ctx));
      try {
        return applyFactCheck([stop], await call("factcheck", factCheck, untangleFactCheckPrompt(ctx.goal, [stop])))[0] ?? { ...stop, facts: [] };
      } catch (err) {
        console.warn("Foundation fact-check failed; keeping the stop as planned", err);
        return stop;
      }
    },
    teachStep: async (ctx) => {
      const taught = await call("teaching", teaching, untangleTeachPrompt(ctx));
      try {
        return applyTeachingCheck(taught, await call("teachingcheck", teachingCheck, untangleTeachingCheckPrompt(ctx.goal, taught)));
      } catch (err) {
        console.warn("Teaching fact-check failed; keeping the teaching as taught", err);
        return taught;
      }
    },
    judge: (ctx) => call("judgement", untangleJudgement, untangleJudgePrompt(ctx)),
    readContrast: (ctx) => call("contrast", contrastRead, untangleContrastPrompt(ctx)),
    reread: (ctx) => call("reread", judgement, untangleRereadPrompt(ctx)),
    readGoal: (ctx) => call("goal", goalRead, untangleGoalPrompt(ctx)),
    teachableMoment: (ctx) => call("moment", teachableMoment, untangleMomentPrompt(ctx)),
  };
}
