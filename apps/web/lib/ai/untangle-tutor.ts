import "server-only";
import { structuredCall } from "@/lib/ai/structured-call";
import type { z } from "zod";
import {
  untangleContrastPrompt,
  untangleContrastQuestionPrompt,
  untangleEdgePrompt,
  untangleFreshCheckPrompt,
  untangleFactCheckPrompt,
  untangleFoundationPrompt,
  untangleGoalPrompt,
  untangleJudgePrompt,
  untangleMomentPrompt,
  untangleNextPlanPrompt,
  untanglePickJudgePrompt,
  untanglePlanPrompt,
  untangleTeachingCheckPrompt,
  untangleTeachPrompt,
} from "@/lib/ai/prompts";
import type { AiCallRecord } from "@/lib/learning/cost";
import { edgeQuestionFaults, storedEdgePlan } from "@/lib/learning/edge-finding";
import { applyFactCheck, applyTeachingCheck } from "@/lib/learning/fact-check";
import { optionSetFaults, openCheck, shuffleOptions, type OptionFault } from "@/lib/learning/options";
import { contrastQuestion, contrastRead, edgePlan, factCheck, goalRead, nextPlan, pickRead, plannedFoundation, plannedRoute, teachableMoment, teaching, teachingCheck, untangleJudgement, type Teaching } from "@/lib/learning/schemas";
import type { UntangleContext, UntangleTutor } from "@/lib/learning/untangle";

/** A teaching as written, the faults its option set has, and whether it has been fact-checked. */
type Written = { taught: Teaching; faults: OptionFault[]; factChecked: boolean };

/**
 * The model behind an Untangle: structured calls on the reason role. Each is
 * named (edge, route, foundation, factcheck, teaching, teachingcheck, judgement, pickjudgement, contrast, contrastquestion, freshcheck, nextplan, goal, moment) and reported to `record`
 * so the route can meter it against the session. A planned Route is fact-checked in a
 * second call before it is returned; if that check fails, the Route stands as planned.
 * Every teaching, first or re-teach, is fact-checked the same way before it is shown,
 * its options included; its option set must also pass the code check (./options.ts).
 * A fresh check keeps the teaching already shown word for word: only its new
 * check is written, and its options pass the code check.
 */
export function untangleTutor(record: (call: AiCallRecord) => Promise<void> | void = () => {}): UntangleTutor {
  const call = <T,>(name: string, schema: z.ZodType<T>, prompt: string): Promise<T> => structuredCall({ name, schema, prompt, record });
  /** The teaching fact-checked (its options too, when it has them), and whether exactly one option was found right. */
  const factChecked = async (ctx: UntangleContext, taught: Teaching): Promise<{ taught: Teaching; oneRight: boolean }> => {
    try {
      const check = await call("teachingcheck", teachingCheck, untangleTeachingCheckPrompt(ctx.goal, taught));
      return { taught: applyTeachingCheck(taught, check), oneRight: check.oneRight !== false };
    } catch (err) {
      console.warn("Teaching fact-check failed; keeping the teaching as taught", err);
      return { taught, oneRight: true };
    }
  };
  /** One teaching, fact-checked when its option set passes the code check (one that fails is written again, so it isn't checked yet), with the faults found. */
  const checkedTeaching = async (ctx: UntangleContext, write: () => Promise<Teaching>): Promise<Written> => {
    const taught = await write();
    const faults = optionSetFaults(taught.check);
    if (faults.length) return { taught, faults, factChecked: false };
    const checked = await factChecked(ctx, taught);
    return { taught: checked.taught, faults: [...optionSetFaults(checked.taught.check), ...(checked.oneRight ? [] : (["two-right"] as const))], factChecked: true };
  };
  /** The option set is checked in code: a fair one is shuffled and kept; an unfair one is written again once, then the check goes open. */
  const fairOptions = async (write: () => Promise<Written>, open: (last: Written) => Promise<Teaching>): Promise<Teaching> => {
    let last: Written | null = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      const written = await write();
      const { taught, faults } = written;
      if (!faults.length && taught.check.options && taught.check.right !== undefined) {
        return { ...taught, check: shuffleOptions({ ...taught.check, options: taught.check.options, right: taught.check.right }) };
      }
      console.warn("A teaching's options failed the option-set check", faults);
      last = written;
    }
    return open(last!);
  };
  /** A teaching with fair options, or asked open: fact-checked either way before it is shown. */
  const fairTeaching = async (ctx: UntangleContext, write: () => Promise<Teaching>): Promise<Teaching> => {
    // An own-words check is asked open: its options are never shown, so they aren't written again (or checked).
    if (ctx.current?.ownWords) return (await factChecked(ctx, openCheck(await write()))).taught;
    // The open check is what's shown: fact-checked, unless the teaching already was.
    return fairOptions(
      () => checkedTeaching(ctx, write),
      async (last) => (last.factChecked ? openCheck(last.taught) : (await factChecked(ctx, openCheck(last.taught))).taught),
    );
  };
  return {
    findEdge: async (ctx) => {
      // Every question's option set passes the code check, or the plan is asked for again once; then a faulty question is dropped.
      let { parts } = await call("edge", edgePlan, untangleEdgePrompt(ctx));
      const faults = parts.flatMap((p) => p.questions.flatMap(edgeQuestionFaults));
      if (faults.length) {
        console.warn("Edge Finding's options failed the option-set check", faults);
        ({ parts } = await call("edge", edgePlan, untangleEdgePrompt(ctx)));
      }
      return storedEdgePlan(parts);
    },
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
    teachStep: (ctx) => fairTeaching(ctx, () => call("teaching", teaching, untangleTeachPrompt(ctx))),
    // No new teaching: the one before, shown and fact-checked already, kept word for word. Only its check is new, and its options pass the code check.
    writeCheck: async (ctx) => {
      const before = ctx.current!.recheckOf!;
      const write = async (): Promise<Teaching> => ({ ...before, check: await call("freshcheck", teaching.shape.check, untangleFreshCheckPrompt(ctx)) });
      if (ctx.current?.ownWords) return openCheck(await write());
      return fairOptions(
        async () => {
          const taught = await write();
          return { taught, faults: optionSetFaults(taught.check), factChecked: false };
        },
        async (last) => openCheck(last.taught),
      );
    },
    judge: (ctx) => call("judgement", untangleJudgement, untangleJudgePrompt(ctx)),
    judgePick: (ctx) => call("pickjudgement", pickRead, untanglePickJudgePrompt(ctx)),
    readContrast: (ctx) => call("contrast", contrastRead, untangleContrastPrompt(ctx)),
    writeContrast: (ctx) => call("contrastquestion", contrastQuestion, untangleContrastQuestionPrompt(ctx)),
    planNext: (ctx) => call("nextplan", nextPlan, untangleNextPlanPrompt(ctx)),
    readGoal: (ctx) => call("goal", goalRead, untangleGoalPrompt(ctx)),
    teachableMoment: (ctx) => call("moment", teachableMoment, untangleMomentPrompt(ctx)),
  };
}
