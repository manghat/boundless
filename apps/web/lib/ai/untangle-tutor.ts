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
// The kit's pure modules, not its index: that one also exports client components.
import { checkInteractive, sampleValues } from "@/lib/interactives/checks";
import { fromWire, type WireInteractive } from "@/lib/interactives/wire";
import { htmlInteractivesMode } from "@/lib/interactives/html/flag";
import type { AiCallRecord } from "@/lib/learning/cost";
import { applyFactCheck, applyTeachingCheck } from "@/lib/learning/fact-check";
import {
  contrastRead,
  edgePlan,
  factCheck,
  goalRead,
  judgement,
  plannedFoundation,
  plannedRoute,
  teachableMoment,
  teaching,
  teachingCheck,
  teachingCheckWithInteractive,
  untangleJudgement,
  type Interactive,
  type TaughtTeaching,
  type TeachingAngle,
  type TeachingWords,
} from "@/lib/learning/schemas";
import { interactiveAllowed } from "@/lib/learning/teaching-policy";
import type { UntangleTutor } from "@/lib/learning/untangle";

/**
 * The model behind an Untangle: structured calls on the reason role. Each is
 * named (edge, route, foundation, factcheck, teaching, teachingcheck, judgement, contrast, reread, goal, moment) and reported to `record`
 * so the route can meter it against the session. A planned Route is fact-checked in a
 * second call before it is returned; if that check fails, the Route stands as planned.
 * Every teaching, first or re-teach, is fact-checked the same way before it is shown.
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

  /** The words alone, fact-checked as before interactives. */
  const checkWords = async (goal: string, words: TeachingWords): Promise<TeachingWords> => {
    try {
      return applyTeachingCheck(words, await call("teachingcheck", teachingCheck, untangleTeachingCheckPrompt(goal, words)));
    } catch (err) {
      console.warn("Teaching fact-check failed; keeping the teaching as taught", err);
      return words;
    }
  };

  /** The words and the interactive, fact-checked together: any problem with the interactive drops it. */
  const checkWithInteractive = async (goal: string, words: TeachingWords, w: Interactive): Promise<TaughtTeaching> => {
    try {
      const check = await call("teachingcheck", teachingCheckWithInteractive, untangleTeachingCheckPrompt(goal, words, { interactive: w, samples: sampleValues(w) }));
      const taught = applyTeachingCheck(words, check);
      if (!check.interactiveProblems.length) return { ...taught, interactive: w };
      return { ...taught, interactive: null, interactiveDropped: drop(`teachingcheck: ${check.interactiveProblems.join(" ")}`) };
    } catch (err) {
      console.warn("Teaching fact-check failed; keeping the teaching as taught", err);
      return { ...words, interactive: null, interactiveDropped: drop("teachingcheck failed") };
    }
  };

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
      const { interactive: wire, ...words } = await call("teaching", teaching, untangleTeachPrompt(ctx));
      const built = deterministic(wire ?? null, ctx.current?.angle ?? null);
      if (built.kind === "checked") return checkWithInteractive(ctx.goal, words, built.interactive);
      const taught = await checkWords(ctx.goal, words);
      if (built.kind === "dropped") return { ...taught, interactive: null, interactiveDropped: built.reason };
      // The learner asked through Let me play with it and the kit found no widget: with the generated-HTML
      // fallback on, mark one to be built. Never for a first teaching. The route builds it after the words are sent (#247).
      if (opts.markHtmlPending && ctx.current?.played && htmlInteractivesMode().mode === "fallback") return { ...taught, interactive: null, htmlPending: true };
      return { ...taught, interactive: null };
    },
    judge: (ctx) => call("judgement", untangleJudgement, untangleJudgePrompt(ctx)),
    readContrast: (ctx) => call("contrast", contrastRead, untangleContrastPrompt(ctx)),
    reread: (ctx) => call("reread", judgement, untangleRereadPrompt(ctx)),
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
