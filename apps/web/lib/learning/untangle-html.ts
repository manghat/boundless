import type { UntangleState, UntangleStep } from "./untangle";

/**
 * The generated-HTML fallback (#247) as it sits on an Untangle's steps. Pure,
 * so the store, the route and the learner's page share it.
 *
 * A teaching the kit gave no widget is marked `htmlPending` (only with
 * `BROADLY_INTERACTIVES_HTML=fallback`). The build runs after the response;
 * its result lands on the step as `htmlInteractive` or `htmlDropped`, and the
 * mark goes. The build is written without moving the Untangle's `rev`, so a
 * learner's step never 409s against it; a step saved from an older read
 * carries the stored build over (`carryHtmlBuilds`) rather than losing it.
 */

/** What a build stores: the document, or why there is none (`budget` when the pool couldn't cover it). */
export type HtmlBuildResult = { html: string } | { dropped: string; detail: string };

/** The steps this request newly marked to be built. */
export function newHtmlBuilds(before: UntangleState, after: UntangleState): number[] {
  return after.steps.flatMap((s, i) => (s.htmlPending && !before.steps[i]?.htmlPending ? [i] : []));
}

/** The state with a build stored on step `i`, or null when that step isn't waiting for one. */
export function withHtmlBuild(state: UntangleState, i: number, result: HtmlBuildResult): UntangleState | null {
  const step = state.steps[i];
  if (!step?.htmlPending) return null;
  const { htmlPending: _pending, ...rest } = step;
  const built: UntangleStep = "html" in result ? { ...rest, htmlInteractive: result.html } : { ...rest, htmlDropped: { reason: result.dropped, detail: result.detail } };
  const steps = [...state.steps];
  steps[i] = built;
  return { ...state, steps };
}

/** A step's stored build, if it has one. */
function buildOf(step: UntangleStep | undefined): HtmlBuildResult | null {
  if (!step || step.htmlPending) return null;
  if (step.htmlInteractive !== undefined) return { html: step.htmlInteractive };
  if (step.htmlDropped) return { dropped: step.htmlDropped.reason, detail: step.htmlDropped.detail };
  return null;
}

/**
 * `into`, with any build `from` has stored on a step `into` still marks
 * pending. The same state back when there is nothing to carry.
 */
export function carryHtmlBuilds(from: UntangleState, into: UntangleState): UntangleState {
  let out = into;
  into.steps.forEach((s, i) => {
    const build = s.htmlPending ? buildOf(from.steps[i]) : null;
    if (build) out = withHtmlBuild(out, i, build) ?? out;
  });
  return out;
}

/** What the interactive should let the learner do: the teaching's Fact and moves. Never the check's question, which it must not answer. */
export function htmlBrief(step: UntangleStep): string {
  const t = step.teaching;
  if (!t) return "Let the learner try the Fact with their own hands.";
  const moves = t.steps.map((m, i) => `${i + 1}. ${m.head}: ${m.body}`).join("\n");
  return [
    `Let the learner try this teaching's idea with their own hands: ${t.fact} ${t.because}`.trim(),
    moves && `The teaching walks through these moves; let them make each one happen:\n${moves}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}
