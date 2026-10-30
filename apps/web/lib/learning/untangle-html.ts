import type { UntangleState, UntangleStep } from "./untangle";

/**
 * The generated-HTML fallback (#247) as it sits on an Untangle's steps. Pure,
 * so the store, the route and the learner's page share it.
 *
 * A teaching where Let me play with it found no kit widget is marked
 * `htmlPending`, stamped `htmlPendingSince` (only with
 * `BROADLY_INTERACTIVES_HTML=fallback`, and only by the route that builds).
 * The build runs after the response; its result lands on the step as
 * `htmlInteractive` or `htmlDropped`, and the mark goes. One pending past
 * `HTML_BUILD_TIMEOUT_MS` reads as dropped (`timeout`). The build is written without moving the Untangle's `rev`, so a
 * learner's step never 409s against it; a step saved from an older read
 * carries the stored build over (`carryHtmlBuilds`) rather than losing it.
 */

/** What a build stores: the document, or why there is none (`budget` when the pool couldn't cover it). */
export type HtmlBuildResult = { html: string } | { dropped: string; detail: string };

/**
 * A build pending longer than this was cut off (the function that ran it was
 * killed, or it never stored): it reads as dropped, `timeout`. Well past the
 * route's 300 s `maxDuration`, which bounds the build.
 */
export const HTML_BUILD_TIMEOUT_MS = 5 * 60 * 1000;

/** The step this request newly marked to be built: the latest, as a request builds at most one. Null when none. */
export function newHtmlBuild(before: UntangleState, after: UntangleState): number | null {
  const i = after.steps.findLastIndex((s, i) => s.htmlPending && !before.steps[i]?.htmlPending);
  return i >= 0 ? i : null;
}

/** `after`, with each step this request newly marked pending stamped with when (`htmlPendingSince`). */
export function stampHtmlPending(before: UntangleState, after: UntangleState, now: Date): UntangleState {
  if (!after.steps.some((s, i) => s.htmlPending && !s.htmlPendingSince && !before.steps[i]?.htmlPending)) return after;
  const since = now.toISOString();
  return { ...after, steps: after.steps.map((s, i) => (s.htmlPending && !s.htmlPendingSince && !before.steps[i]?.htmlPending ? { ...s, htmlPendingSince: since } : s)) };
}

/** Whether a pending build has waited past `HTML_BUILD_TIMEOUT_MS`. One with no stamp is from before stamps, and has. */
export function htmlBuildTimedOut(step: UntangleStep, now: Date): boolean {
  if (!step.htmlPending) return false;
  const since = step.htmlPendingSince ? Date.parse(step.htmlPendingSince) : NaN;
  return !Number.isFinite(since) || now.getTime() - since > HTML_BUILD_TIMEOUT_MS;
}

/**
 * The state as it reads now: a build pending past `HTML_BUILD_TIMEOUT_MS` is
 * dropped (`timeout`), so neither the page nor the server waits on it for
 * ever. The same state back when none has.
 */
export function settleStaleHtmlBuilds(state: UntangleState, now: Date): UntangleState {
  let out = state;
  state.steps.forEach((s, i) => {
    if (htmlBuildTimedOut(s, now)) out = withHtmlBuild(out, i, { dropped: "timeout", detail: "the build didn't finish in time" }) ?? out;
  });
  return out;
}

/** The state with a build stored on step `i`, or null when that step isn't waiting for one. */
export function withHtmlBuild(state: UntangleState, i: number, result: HtmlBuildResult): UntangleState | null {
  const step = state.steps[i];
  if (!step?.htmlPending) return null;
  const { htmlPending: _pending, htmlPendingSince: _since, ...rest } = step;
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

/** One step's build as a light poll serves it (`GET /api/untangles/:id?builds=…`): still pending, built, or dropped. */
export type HtmlBuildView = { step: number } & ({ pending: true } | { html: string } | { dropped: string; detail: string });

/** The builds of steps `wanted` that wait on one or have one: no other field of the step, and nothing for steps that never had a build. */
export function htmlBuildsOf(state: UntangleState, wanted: readonly number[]): HtmlBuildView[] {
  return [...new Set(wanted)]
    .sort((a, b) => a - b)
    .flatMap((i): HtmlBuildView[] => {
      const s = state.steps[i];
      if (!s) return [];
      if (s.htmlPending) return [{ step: i, pending: true }];
      const build = buildOf(s);
      return build ? [{ step: i, ...build }] : [];
    });
}

/** `cur`, with each built or dropped build in `builds` stored on its step if that step still waits on one. The same state back when nothing changes. */
export function foldHtmlBuilds(cur: UntangleState, builds: readonly HtmlBuildView[]): UntangleState {
  let out = cur;
  for (const b of builds) {
    if ("pending" in b) continue;
    const { step, ...result } = b;
    out = withHtmlBuild(out, step, result) ?? out;
  }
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
