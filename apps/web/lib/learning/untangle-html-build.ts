import "server-only";
import { after } from "next/server";
import { buildHtmlInteractive } from "@/lib/interactives/html/build";
import { htmlInteractivesMode } from "@/lib/interactives/html/flag";
import { learnerContextBlock } from "@/lib/ai/prompts";
import { loadLearnerContext } from "./learner-context-service";
import { tryAiBudget } from "./service";
import type { UntangleState } from "./untangle";
import { htmlBrief, newHtmlBuild, type HtmlBuildResult } from "./untangle-html";
import { storeHtmlBuild } from "./untangle-service";

/**
 * Build the generated-HTML interactive a request newly marked pending (#247),
 * once the response is sent (`after()`): the words never wait. At most one
 * per request, so it fits in the route's `maxDuration`; a build cut off
 * anyway reads as dropped (`timeout`) once `HTML_BUILD_TIMEOUT_MS` passes.
 * Each build is admitted quietly against the learner's pool as `interactive`;
 * when it doesn't fit, it's skipped and stored as `budget`, with no 429 and
 * no event. Its meter is closed whatever happens. With
 * `BROADLY_INTERACTIVES_HTML` off, nothing is scheduled.
 */
export function scheduleHtmlBuilds(learner: { id: string; isOwner: boolean }, before: UntangleState, next: UntangleState): void {
  if (htmlInteractivesMode().mode !== "fallback") return;
  const i = newHtmlBuild(before, next);
  if (i === null) return;
  after(async () => {
    try {
      await storeHtmlBuild(learner.id, next.id, i, await buildFor(learner, next, i));
    } catch (err) {
      console.error("generated-HTML build failed to store", err);
    }
  });
}

async function buildFor(learner: { id: string; isOwner: boolean }, state: UntangleState, i: number): Promise<HtmlBuildResult> {
  const step = state.steps[i]!;
  const meter = await tryAiBudget(learner, "interactive", { sessionId: state.id });
  if (!meter) return { dropped: "budget", detail: "the learner's pool couldn't cover a build" };
  const fact = factStatement(state, step.stopKey, step.factSlug) ?? step.teaching?.fact ?? step.hunch.prompt;
  try {
    const learnerBlock = learnerContextBlock(await loadLearnerContext(learner.id));
    return await buildHtmlInteractive({ fact, brief: htmlBrief(step), learnerBlock, record: meter.record });
  } catch (err) {
    // buildHtmlInteractive never throws by contract; a build that does is dropped, not left pending.
    return { dropped: "run", detail: `build threw: ${(err instanceof Error ? err.message : String(err)).slice(0, 200)}` };
  } finally {
    await meter.close();
  }
}

/** The stored Fact, from the latest Route that has it. */
function factStatement(state: UntangleState, stopKey: string, factSlug: string): string | null {
  for (const r of [...state.routes].reverse()) {
    const fact = r.stops.find((s) => s.key === stopKey)?.facts.find((f) => f.slug === factSlug);
    if (fact) return fact.statement;
  }
  return null;
}
