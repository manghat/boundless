import "server-only";
import { groundedSearch } from "@/lib/ai/grounded-search";
import { structuredCall } from "@/lib/ai/structured-call";
import type { z } from "zod";
import {
  untangleContrastPrompt,
  untangleContrastQuestionPrompt,
  untangleEdgePrompt,
  untangleFreshCheckPrompt,
  untangleFactCheckPrompt,
  untangleFoundationPrompt,
  untangleFoundationSearchPrompt,
  untangleGoalPrompt,
  untangleJudgePrompt,
  untangleMomentPrompt,
  untangleNextPlanPrompt,
  untanglePickJudgePrompt,
  untanglePlanPrompt,
  untangleSearchPrompt,
  untangleTeachingCheckPrompt,
  untangleTeachPrompt,
} from "@/lib/ai/prompts";
// The kit's pure modules, not its index: that one also exports client components.
import { checkInteractive, sampleValues } from "@/lib/interactives/checks";
import { fromWire, type WireInteractive } from "@/lib/interactives/wire";
import { htmlInteractivesMode } from "@/lib/interactives/html/flag";
import type { AiCallRecord } from "@/lib/learning/cost";
import { edgeQuestionFaults, storedEdgePlan } from "@/lib/learning/edge-finding";
import { applyFactCheck, applyTeachingCheck, dropUngroundedExact, needsSource, type UnsourcedDrop } from "@/lib/learning/fact-check";
import { appendSources, groundedStops, NO_SOURCES } from "@/lib/learning/grounding";
import { taughtTexts, untaughtNote, untaughtTerms } from "@/lib/learning/check-terms";
import { optionFaultNotes, optionSetFaults, openCheck, shuffleOptions, type OptionFault } from "@/lib/learning/options";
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
  type RouteSources,
  type RouteStop,
  type TaughtTeaching,
  type Teaching,
  type TeachingAngle,
} from "@/lib/learning/schemas";
import { interactiveAllowed } from "@/lib/learning/teaching-policy";
import type { UntangleContext, UntangleTutor } from "@/lib/learning/untangle";

/** A teaching as written (with its interactive, or why one was dropped), the faults its option set has, the untaught terms its check uses, and whether it has been fact-checked. */
type Written = { taught: TaughtTeaching; faults: OptionFault[]; untaught: string[]; factChecked: boolean };

/** What a rewrite is told about the check before it: empty when nothing was wrong. */
const rewriteNote = (w: Written) => [optionFaultNotes(w.taught.check, w.faults), untaughtNote(w.untaught)].filter(Boolean).join(" ");
/** A written check whose options pass the code check. */
const fairSet = (w: Written) => !w.faults.length && !!w.taught.check.options && w.taught.check.right !== undefined;

/**
 * The model behind an Untangle: structured calls on the reason role. Each is
 * named (edge, route, foundation, factcheck, teaching, teachingcheck, judgement, pickjudgement, contrast, contrastquestion, freshcheck, nextplan, goal, moment) and reported to `record`
 * so the route can meter it against the session. A Route starts with a grounded search
 * (./grounded-search.ts); past the search cap, or when the search fails or finds nothing,
 * it is planned from memory with every Fact ungrounded. It is fact-checked against the same
 * pages in a second call before it is returned; if that check fails, the Route stands as
 * planned. Either way an ungrounded exact Fact is then dropped, in code. A foundation stop
 * plans from the stored pages and searches again only when a Fact comes back ungrounded.
 * Every teaching, first or re-teach, is fact-checked the same way before it is shown,
 * its options included; its option set must also pass the code check (./options.ts).
 * A fresh check keeps the teaching already shown word for word: only its new
 * check is written, and its options pass the code check.
 *
 * A check that fails the code check, or uses a term or symbol nothing shown
 * has taught (./check-terms.ts), is written again once, told what was wrong:
 * which option, by how much, which term (#250).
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
    /** Whether a grounded search may run, asked just before one: false past the learner's search cap. */
    maySearch?: () => Promise<boolean>;
    /** Test seam: the grounded search. */
    search?: typeof groundedSearch;
    /** Told what the code rule dropped from each plan, so the harness can count what a procedural Route loses. */
    onDropped?: (dropped: UnsourcedDrop) => void;
    /**
     * Reads the Learner Context, fresh for each call, so a line kept mid-session
     * shapes the very next teaching. Goes only to the calls that write for the
     * learner: the judges' prompts take no context. The harness passes none.
     */
    learnerContext?: () => Promise<string | null>;
  } = {},
): UntangleTutor {
  const call = <T,>(name: string, schema: z.ZodType<T>, prompt: string): Promise<T> => structuredCall({ name, schema, prompt, record });
  const context = async () => (await opts.learnerContext?.()) ?? null;
  /** One grounded search, or none: never blocks the session. */
  const search = async (name: string, prompt: string): Promise<RouteSources> => {
    try {
      if (opts.maySearch && !(await opts.maySearch())) {
        console.warn(`Skipping ${name}: the search cap is reached`);
        return NO_SOURCES;
      }
      const found = await (opts.search ?? groundedSearch)({ name, prompt, record });
      if (!found.pages.length) console.warn(`${name} found no pages`);
      return found;
    } catch (err) {
      console.warn(`${name} failed; planning from memory`, err);
      return NO_SOURCES;
    }
  };
  /** The stops without what the rule drops, and what it dropped reported. */
  const sourcedStops = (stops: RouteStop[], sources: RouteSources, plan: UnsourcedDrop["plan"]): RouteStop[] => {
    const kept = dropUngroundedExact(stops, sources);
    const left = new Set(kept.flatMap((s) => s.facts.map((f) => f.slug)));
    const emptied = stops.filter((s) => s.facts.length && !s.facts.some((f) => left.has(f.slug))).map(({ key, label, role }) => ({ key, label, role }));
    opts.onDropped?.({
      planned: stops.flatMap((s) => s.facts).length,
      facts: stops.flatMap((s) => s.facts.filter((f) => !left.has(f.slug)).map((f) => f.statement)),
      stops: emptied.length,
      emptied,
      plan,
    });
    return kept;
  };
  /** The stops fact-checked against these pages; if the check fails, they stand as they are. */
  const factCheckedStops = async (goal: string, stops: RouteStop[], sources: RouteSources): Promise<RouteStop[]> => {
    try {
      return applyFactCheck(stops, await call("factcheck", factCheck, untangleFactCheckPrompt(goal, stops, sources)), sources.pages);
    } catch (err) {
      console.warn("Fact-check failed; keeping the stops as planned", err);
      return stops;
    }
  };
  /**
   * The teaching fact-checked (its options too, when it has them), and whether exactly one option was found right.
   * An interactive it carries is checked in the same call: any problem with it, or a check that throws, drops it.
   */
  const factChecked = async (ctx: UntangleContext, taught: TaughtTeaching): Promise<{ taught: TaughtTeaching; oneRight: boolean }> => {
    const { interactive: w, ...words } = taught;
    try {
      if (!w) {
        const check = await call("teachingcheck", teachingCheck, untangleTeachingCheckPrompt(ctx.goal, words, undefined, ctx.current?.procedural ?? null));
        return { taught: applyTeachingCheck(taught, check), oneRight: check.oneRight !== false };
      }
      const check = await call("teachingcheck", teachingCheckWithInteractive, untangleTeachingCheckPrompt(ctx.goal, words, { interactive: w, samples: sampleValues(w) }, ctx.current?.procedural ?? null));
      const checked = applyTeachingCheck(words, check);
      const oneRight = check.oneRight !== false;
      if (!check.interactiveProblems.length) return { taught: { ...checked, interactive: w }, oneRight };
      return { taught: { ...checked, interactive: null, interactiveDropped: drop(`teachingcheck: ${check.interactiveProblems.join(" ")}`) }, oneRight };
    } catch (err) {
      console.warn("Teaching fact-check failed; keeping the teaching as taught", err);
      return { taught: w ? { ...words, interactive: null, interactiveDropped: drop("teachingcheck failed") } : taught, oneRight: true };
    }
  };
  const untaughtIn = (ctx: UntangleContext, t: TaughtTeaching) => untaughtTerms(t.check, taughtTexts(ctx, t));
  /** One teaching, fact-checked when its option set passes the code check (one that fails is written again, so it isn't checked yet), with the faults and untaught terms found. */
  const checkedTeaching = async (ctx: UntangleContext, write: () => Promise<TaughtTeaching>): Promise<Written> => {
    const taught = await write();
    const faults = optionSetFaults(taught.check);
    if (faults.length) return { taught, faults, untaught: untaughtIn(ctx, taught), factChecked: false };
    const checked = await factChecked(ctx, taught);
    return {
      taught: checked.taught,
      faults: [...optionSetFaults(checked.taught.check), ...(checked.oneRight ? [] : (["two-right"] as const))],
      untaught: untaughtIn(ctx, checked.taught),
      factChecked: true,
    };
  };
  /**
   * The option set is checked in code: a fair one with no untaught term is shuffled and kept. Anything else is written
   * again once, told what was wrong. Of the two, a fair set is kept (the one with fewer untaught terms, the rewrite on a
   * tie); with neither fair, the check goes open.
   */
  const fairOptions = async (write: (redo: string | null) => Promise<Written>, open: (last: Written) => Promise<TaughtTeaching>): Promise<TaughtTeaching> => {
    const first = await write(null);
    if (fairSet(first) && !first.untaught.length) return shuffled(first.taught);
    console.warn("A teaching's check failed its checks; writing it again", first.faults, first.untaught);
    const second = await write(rewriteNote(first));
    const kept = [second, first].filter(fairSet).sort((a, b) => a.untaught.length - b.untaught.length)[0];
    if (kept) return shuffled(kept.taught);
    console.warn("A teaching's options failed the option-set check twice; asking it open", second.faults);
    return open(second);
  };
  /** An open check (own words) with an untaught term is written again once, told which; the one with fewer is kept, the rewrite on a tie. */
  const plainOpen = async <T extends TaughtTeaching>(ctx: UntangleContext, write: (redo: string | null) => Promise<T>): Promise<T> => {
    const first = openCheck(await write(null));
    const untaught = untaughtIn(ctx, first);
    if (!untaught.length) return first;
    console.warn("An open check used untaught terms; writing it again", untaught);
    const second = openCheck(await write(untaughtNote(untaught)));
    return untaughtIn(ctx, second).length <= untaught.length ? second : first;
  };
  /** A teaching with fair options, or asked open: fact-checked either way before it is shown. */
  const fairTeaching = async (ctx: UntangleContext, write: (redo: string | null) => Promise<TaughtTeaching>): Promise<TaughtTeaching> => {
    // An own-words check is asked open: its options are never shown, so they aren't written again for them (or checked).
    if (ctx.current?.ownWords) return (await factChecked(ctx, await plainOpen(ctx, write))).taught;
    // The open check is what's shown: fact-checked, unless the teaching already was.
    return fairOptions(
      (redo) => checkedTeaching(ctx, () => write(redo)),
      async (last) => (last.factChecked ? openCheck(last.taught) : (await factChecked(ctx, openCheck(last.taught))).taught),
    );
  };
  /** The tutor's teaching, its interactive through the deterministic checks: kept to be fact-checked with the words, stripped, or dropped with its reason. */
  const writeTeaching = async (ctx: UntangleContext, redo: string | null): Promise<TaughtTeaching> => {
    const { interactive: wire, ...words } = await call("teaching", teaching, untangleTeachPrompt(ctx, redo, await context()));
    const built = deterministic(wire ?? null, ctx.current?.angle ?? null);
    if (built.kind === "checked") return { ...words, interactive: built.interactive };
    if (built.kind === "dropped") return { ...words, interactive: null, interactiveDropped: built.reason };
    return { ...words, interactive: null };
  };
  return {
    findEdge: async (ctx) => {
      // Every question's option set passes the code check, or the plan is asked for again once; then a faulty question is dropped.
      let { parts } = await call("edge", edgePlan, untangleEdgePrompt(ctx, await context()));
      const faults = parts.flatMap((p) => p.questions.flatMap(edgeQuestionFaults));
      if (faults.length) {
        console.warn("Edge Finding's options failed the option-set check", faults);
        ({ parts } = await call("edge", edgePlan, untangleEdgePrompt(ctx, await context())));
      }
      return storedEdgePlan(parts);
    },
    planRoute: async (ctx) => {
      const sources = await search("routesearch", untangleSearchPrompt(ctx));
      const { stops, procedural } = await call("route", plannedRoute, untanglePlanPrompt(ctx, sources, await context()));
      const read = groundedStops(stops, sources.pages).map((s) => ({ ...s, procedural }));
      return { stops: sourcedStops(await factCheckedStops(ctx.goal, read, sources), sources, "route"), sources };
    },
    planFoundation: async (ctx) => {
      const { stop: planned } = await call("foundation", plannedFoundation, untangleFoundationPrompt(ctx, await context()));
      const stop = groundedStops([planned], ctx.sources.pages)[0]!;
      const checkedOn = async (from: RouteStop, sources: RouteSources) => (await factCheckedStops(ctx.goal, [from], sources))[0] ?? { ...from, facts: [] };
      let sources = ctx.sources;
      let checked = await checkedOn(stop, sources);
      if (checked.facts.some((f) => needsSource(f, sources))) {
        // A page that doesn't hold a Fact is no page: the search and the second check read that Fact as ungrounded.
        const open = { ...checked, facts: checked.facts.map((f) => (needsSource(f, sources) ? { ...f, grounding: null } : f)) };
        const found = await search("detoursearch", untangleFoundationSearchPrompt(ctx.goal, open));
        if (found.pages.length) {
          sources = appendSources(sources, found);
          checked = await checkedOn(open, sources);
        }
      }
      return { stop: sourcedStops([checked], sources, "foundation")[0] ?? { ...checked, facts: [] }, sources };
    },
    teachStep: async (ctx) => {
      const taught = await fairTeaching(ctx, (redo) => writeTeaching(ctx, redo));
      if (taught.interactive || taught.interactiveDropped) return taught;
      // The learner asked through Let me play with it and the kit found no widget: with the generated-HTML
      // fallback on, mark one to be built. Never for a first teaching. The route builds it after the words are sent (#247).
      if (opts.markHtmlPending && ctx.current?.played && htmlInteractivesMode().mode === "fallback") return { ...taught, interactive: null, htmlPending: true };
      return { ...taught, interactive: null };
    },
    // No new teaching: the one before, shown and fact-checked already, kept word for word. Only its check is new, and its options pass the code check.
    writeCheck: async (ctx) => {
      const before = ctx.current!.recheckOf!;
      const write = async (redo: string | null): Promise<Teaching> => ({ ...before, check: await call("freshcheck", teaching.shape.check, untangleFreshCheckPrompt(ctx, redo, await context())) });
      if (ctx.current?.ownWords) return plainOpen(ctx, write);
      return fairOptions(
        async (redo) => {
          const taught = await write(redo);
          return { taught, faults: optionSetFaults(taught.check), untaught: untaughtIn(ctx, taught), factChecked: false };
        },
        async (last) => openCheck(last.taught),
      );
    },
    judge: (ctx) => call("judgement", untangleJudgement, untangleJudgePrompt(ctx)),
    judgePick: (ctx) => call("pickjudgement", pickRead, untanglePickJudgePrompt(ctx)),
    readContrast: async (ctx) => call("contrast", contrastRead, untangleContrastPrompt(ctx)),
    writeContrast: async (ctx) => call("contrastquestion", contrastQuestion, untangleContrastQuestionPrompt(ctx, await context())),
    planNext: async (ctx) => call("nextplan", nextPlan, untangleNextPlanPrompt(ctx, await context())),
    readGoal: async (ctx) => call("goal", goalRead, untangleGoalPrompt(ctx)),
    teachableMoment: async (ctx) => call("moment", teachableMoment, untangleMomentPrompt(ctx, await context())),
  };
}

/** A fair set, its options in a fresh order. */
function shuffled(t: TaughtTeaching): TaughtTeaching {
  return { ...t, check: shuffleOptions({ ...t.check, options: t.check.options!, right: t.check.right! }) };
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
