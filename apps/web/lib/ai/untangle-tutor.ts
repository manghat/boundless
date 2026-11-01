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
// The kit's pure modules, not its index: that one also exports client components.
import { checkInteractive, sampleValues } from "@/lib/interactives/checks";
import { fromWire, type WireInteractive } from "@/lib/interactives/wire";
import { htmlInteractivesMode } from "@/lib/interactives/html/flag";
import type { AiCallRecord } from "@/lib/learning/cost";
import { edgeQuestionFaults, storedEdgePlan } from "@/lib/learning/edge-finding";
import { applyFactCheck, applyTeachingCheck } from "@/lib/learning/fact-check";
import { optionSetFaults, openCheck, shuffleOptions, type OptionFault } from "@/lib/learning/options";
import {
  contrastQuestion,
  contrastRead,
  edgePlan,
  factCheck,
  goalRead,
  nextPlan,
  pickRead,
  plannedFoundation,
  plannedRoute,
  teachableMoment,
  teaching,
  teachingCheck,
  teachingCheckWithInteractive,
  untangleJudgement,
  type Interactive,
  type TaughtTeaching,
  type Teaching,
  type TeachingAngle,
} from "@/lib/learning/schemas";
import { interactiveAllowed } from "@/lib/learning/teaching-policy";
import type { UntangleContext, UntangleTutor } from "@/lib/learning/untangle";

/** A teaching as written (with its interactive, or why one was dropped), the faults its option set has, and whether it has been fact-checked. */
type Written = { taught: TaughtTeaching; faults: OptionFault[]; factChecked: boolean };

/**
 * The model behind an Untangle: structured calls on the reason role. Each is
 * named (edge, route, foundation, factcheck, teaching, teachingcheck, judgement, pickjudgement, contrast, contrastquestion, freshcheck, nextplan, goal, moment) and reported to `record`
 * so the route can meter it against the session. A planned Route is fact-checked in a
 * second call before it is returned; if that check fails, the Route stands as planned.
 * Every teaching, first or re-teach, is fact-checked the same way before it is shown,
 * its options included; its option set must also pass the code check (./options.ts).
 * A fresh check keeps the teaching already shown word for word: only its new
 * check is written, and its options pass the code check.
 *
 * A teaching may carry an interactive (spec #244). It passes the deterministic
 * checks first, then the same teaching check, extended and given the sample
 * values worked out. Any failure, or a check that throws, drops it with no
 * retry: the words are shown, and the reason goes with the step.
 */
export function untangleTutor(
  record: (call: AiCallRecord) => Promise<void> | void = () => {},
  opts: {
    /**
     * Mark a teaching `htmlPending` for a generated-HTML build (#247). Only the
     * untangle route passes it, as only it schedules the build; any other
     * caller (the harness, Practice planning) never marks one, so no step waits on a build that never comes.
     */
    markHtmlPending?: boolean;
  } = {},
): UntangleTutor {
  const call = <T,>(name: string, schema: z.ZodType<T>, prompt: string): Promise<T> => structuredCall({ name, schema, prompt, record });
  /**
   * The teaching fact-checked (its options too, when it has them), and whether exactly one option was found right.
   * An interactive it carries is checked in the same call: any problem with it, or a check that throws, drops it.
   */
  const factChecked = async (ctx: UntangleContext, taught: TaughtTeaching): Promise<{ taught: TaughtTeaching; oneRight: boolean }> => {
    const { interactive: w, ...words } = taught;
    try {
      if (!w) {
        const check = await call("teachingcheck", teachingCheck, untangleTeachingCheckPrompt(ctx.goal, words));
        return { taught: applyTeachingCheck(taught, check), oneRight: check.oneRight !== false };
      }
      const check = await call("teachingcheck", teachingCheckWithInteractive, untangleTeachingCheckPrompt(ctx.goal, words, { interactive: w, samples: sampleValues(w) }));
      const checked = applyTeachingCheck(words, check);
      const oneRight = check.oneRight !== false;
      if (!check.interactiveProblems.length) return { taught: { ...checked, interactive: w }, oneRight };
      return { taught: { ...checked, interactive: null, interactiveDropped: drop(`teachingcheck: ${check.interactiveProblems.join(" ")}`) }, oneRight };
    } catch (err) {
      console.warn("Teaching fact-check failed; keeping the teaching as taught", err);
      return { taught: w ? { ...words, interactive: null, interactiveDropped: drop("teachingcheck failed") } : taught, oneRight: true };
    }
  };
  /** One teaching, fact-checked when its option set passes the code check (one that fails is written again, so it isn't checked yet), with the faults found. */
  const checkedTeaching = async (ctx: UntangleContext, write: () => Promise<TaughtTeaching>): Promise<Written> => {
    const taught = await write();
    const faults = optionSetFaults(taught.check);
    if (faults.length) return { taught, faults, factChecked: false };
    const checked = await factChecked(ctx, taught);
    return { taught: checked.taught, faults: [...optionSetFaults(checked.taught.check), ...(checked.oneRight ? [] : (["two-right"] as const))], factChecked: true };
  };
  /** The option set is checked in code: a fair one is shuffled and kept; an unfair one is written again once, then the check goes open. */
  const fairOptions = async (write: () => Promise<Written>, open: (last: Written) => Promise<TaughtTeaching>): Promise<TaughtTeaching> => {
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
  const fairTeaching = async (ctx: UntangleContext, write: () => Promise<TaughtTeaching>): Promise<TaughtTeaching> => {
    // An own-words check is asked open: its options are never shown, so they aren't written again (or checked).
    if (ctx.current?.ownWords) return (await factChecked(ctx, openCheck(await write()))).taught;
    // The open check is what's shown: fact-checked, unless the teaching already was.
    return fairOptions(
      () => checkedTeaching(ctx, write),
      async (last) => (last.factChecked ? openCheck(last.taught) : (await factChecked(ctx, openCheck(last.taught))).taught),
    );
  };
  /** The tutor's teaching, its interactive through the deterministic checks: kept to be fact-checked with the words, stripped, or dropped with its reason. */
  const writeTeaching = async (ctx: UntangleContext): Promise<TaughtTeaching> => {
    const { interactive: wire, ...words } = await call("teaching", teaching, untangleTeachPrompt(ctx));
    const built = deterministic(wire ?? null, ctx.current?.angle ?? null);
    if (built.kind === "checked") return { ...words, interactive: built.interactive };
    if (built.kind === "dropped") return { ...words, interactive: null, interactiveDropped: built.reason };
    return { ...words, interactive: null };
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
    teachStep: async (ctx) => {
      const taught = await fairTeaching(ctx, () => writeTeaching(ctx));
      if (taught.interactive || taught.interactiveDropped) return taught;
      // The learner asked through Let me play with it and the kit found no widget: with the generated-HTML
      // fallback on, mark one to be built. Never for a first teaching. The route builds it after the words are sent (#247).
      if (opts.markHtmlPending && ctx.current?.played && htmlInteractivesMode().mode === "fallback") return { ...taught, interactive: null, htmlPending: true };
      return { ...taught, interactive: null };
    },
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

type Built = { kind: "none" } | { kind: "dropped"; reason: string } | { kind: "checked"; interactive: Interactive };

/**
 * The deterministic half: a widget the angle may not carry is stripped (the
 * prompt asked for none, so it's no drop); then zod and the kit's checks, on
 * the kit's own shape. A failure is a drop, with its reasons.
 */
function deterministic(wire: WireInteractive | null, angle: TeachingAngle | null): Built {
  if (!wire) return { kind: "none" };
  const spec = fromWire(wire);
  if (!interactiveAllowed(angle, spec)) {
    console.warn(`Interactive stripped: a ${spec.kind} doesn't belong on the ${angle ?? "first"} angle`);
    return { kind: "none" };
  }
  const checked = checkInteractive(spec);
  return checked.ok ? { kind: "checked", interactive: checked.interactive } : { kind: "dropped", reason: drop(`checks: ${checked.reasons.join("; ")}`) };
}

/** A drop's reason, logged as it is recorded on the step. */
function drop(reason: string): string {
  console.warn(`Interactive dropped: ${reason}`);
  return reason;
}
