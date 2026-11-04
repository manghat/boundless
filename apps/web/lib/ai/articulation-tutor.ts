import "server-only";
import { z } from "zod";
import { structuredCall } from "@/lib/ai/structured-call";
import { statementAlternativesPrompt, statementDraftPrompt, statementLevelPrompt } from "@/lib/ai/prompts";
import { bloomLevel } from "@/lib/learning/schemas";
import { purposeKind, purposeWords } from "@/lib/learning/outcome-statement";
import { statementDraft, type ArticulationTutor } from "@/lib/learning/articulation";
import type { AiCallRecord } from "@/lib/learning/cost";

const draftReply = z.object({
  drafts: z.array(statementDraft).min(1).max(4),
  oneKind: bloomLevel.nullable().describe("The one kind every draft is, when the reason points to one; null when they spread."),
});

const alternativesReply = z.object({ alternatives: z.array(z.string().trim().min(3).max(200)).min(1).max(4) });
const levelReply = z.object({ bloom: bloomLevel });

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
    alternatives: (input) =>
      structuredCall({
        name: "statement-alternatives",
        schema: alternativesReply,
        prompt: statementAlternativesPrompt({ ...input, purpose: purposeWords(input.purpose) }),
        record: deps.record,
      }),
    reinfer: (input) =>
      structuredCall({
        name: "statement-level",
        schema: levelReply,
        prompt: statementLevelPrompt({ ...input, purpose: purposeWords(input.purpose) }),
        record: deps.record,
      }),
  };
}
