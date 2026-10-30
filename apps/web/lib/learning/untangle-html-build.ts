import "server-only";
import { after } from "next/server";
import { buildHtmlInteractive } from "@/lib/interactives/html/build";
import { htmlInteractivesMode } from "@/lib/interactives/html/flag";
import { tryAiBudget } from "./service";
import type { UntangleState } from "./untangle";
import { htmlBrief, newHtmlBuilds, type HtmlBuildResult } from "./untangle-html";
import { storeHtmlBuild } from "./untangle-service";

/**
 * Build the generated-HTML interactives a request newly marked pending (#247),
 * once the response is sent (`after()`): the words never wait. Each build is
 * admitted quietly against the learner's pool as `interactive`; when it
 * doesn't fit, it's skipped and stored as `budget`, with no 429 and no
 * event. With `BROADLY_INTERACTIVES_HTML` off, nothing is scheduled.
 */
export function scheduleHtmlBuilds(learner: { id: string; isOwner: boolean }, before: UntangleState, next: UntangleState): void {
  if (htmlInteractivesMode().mode !== "fallback") return;
  const steps = newHtmlBuilds(before, next);
  if (!steps.length) return;
  after(async () => {
    for (const i of steps) {
      try {
        await storeHtmlBuild(learner.id, next.id, i, await buildFor(learner, next, i));
      } catch (err) {
        console.error("generated-HTML build failed to store", err);
      }
    }
  });
}

async function buildFor(learner: { id: string; isOwner: boolean }, state: UntangleState, i: number): Promise<HtmlBuildResult> {
  const step = state.steps[i]!;
  const record = await tryAiBudget(learner, "interactive", { sessionId: state.id });
  if (!record) return { dropped: "budget", detail: "the learner's pool couldn't cover a build" };
  const fact = factStatement(state, step.stopKey, step.factSlug) ?? step.teaching?.fact ?? step.hunch.prompt;
  return buildHtmlInteractive({ fact, brief: htmlBrief(step), record });
}

/** The stored Fact, from the latest Route that has it. */
function factStatement(state: UntangleState, stopKey: string, factSlug: string): string | null {
  for (const r of [...state.routes].reverse()) {
    const fact = r.stops.find((s) => s.key === stopKey)?.facts.find((f) => f.slug === factSlug);
    if (fact) return fact.statement;
  }
  return null;
}
