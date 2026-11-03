import "server-only";
import { z } from "zod";
import { structuredCall } from "@/lib/ai/structured-call";
import { statementDraftPrompt } from "@/lib/ai/prompts";
import { bloomLevel } from "@/lib/learning/schemas";
import { purposeKind, purposeWords } from "@/lib/learning/outcome-statement";
import { statementDraft, type ArticulationTutor } from "@/lib/learning/articulation";
import type { AiCallRecord } from "@/lib/learning/cost";

const draftReply = z.object({
  drafts: z.array(statementDraft).min(1).max(4),
  oneKind: bloomLevel.nullable().describe("The one kind every draft is, when the reason points to one; null when they spread."),
});

/**
 * The articulation calls through the tutor interface (spec #254). Each call's
 * usage goes to `record`; the route records it as `articulate`, unmetered
 * and outside the daily pool, so articulating is never blocked.
 */
export function articulationTutor(deps: { record: (call: AiCallRecord) => Promise<void> | void }): ArticulationTutor {
  return {
    draft: (input) =>
      structuredCall({
        name: "statement-drafts",
        schema: draftReply,
        prompt: statementDraftPrompt({
          words: input.words,
          purpose: purposeWords(input.purpose),
          ownWordsPurpose: Boolean(input.purpose && "words" in input.purpose),
          oneKind: input.kind ?? purposeKind(input.purpose),
        }),
        record: deps.record,
      }),
  };
}
