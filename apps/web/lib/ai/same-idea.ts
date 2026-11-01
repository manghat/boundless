import "server-only";
import { embedMany, generateText, Output } from "ai";
import { z } from "zod";
import { tutor } from "@/lib/ai/tutor";
import { sameIdeaEmbeddingText, sameIdeaPrompt } from "@/lib/ai/prompts";
import { latencySince, usageFromCall, type AiCallRecord } from "@/lib/learning/cost";
import type { SameIdeaInput } from "@/lib/learning/learner-map";

/**
 * The tutor's Same Idea operations: embedding ideas, and judging nearest
 * matches. Background only, outside the learner's allowance (recorded as
 * `identity` usage).
 */

export type Idea = { id: string; label: string; definition: string | null };

/** Width of stored embeddings. */
export const EMBEDDING_DIMENSIONS = 768;

export async function embedIdeas(ideas: Pick<Idea, "label" | "definition">[]): Promise<{ embeddings: number[][]; model: string; call: AiCallRecord }> {
  const model = tutor().embeddingId;
  if (!ideas.length) return { embeddings: [], model, call: { model, inputTokens: 0, cachedInputTokens: 0, outputTokens: 0, searchQueries: 0 } };
  const values = ideas.map(sameIdeaEmbeddingText);
  const startedAt = Date.now();
  const { embeddings, usage } = await embedMany({ model: tutor().embedding, values, dimensions: EMBEDDING_DIMENSIONS, maxParallelCalls: 2 });
  // Gemini doesn't report embedding tokens; estimate about four characters a token.
  const tokens = Number.isFinite(usage?.tokens) && usage.tokens > 0 ? usage.tokens : Math.ceil(values.join(" ").length / 4);
  return { embeddings, model, call: { model, inputTokens: tokens, cachedInputTokens: 0, outputTokens: 0, searchQueries: 0, latencyMs: latencySince(startedAt) } };
}

const sameIdeaJudgements = z.object({
  judgements: z.array(
    z.object({
      pair: z.number().describe("The pair's number, as listed."),
      verdict: z.enum(["same", "different", "unsure"]),
      grain: z.enum(["same", "a-narrower", "b-narrower"]).describe("Whether A and B sit at the same grain, or which of them is the narrower idea."),
    }),
  ),
});

/** Judge each pair (a is the newcomer). A pair the model leaves out is unsure. */
export async function judgeSameIdeas(pairs: { a: Idea; b: Idea }[]): Promise<{ verdicts: SameIdeaInput[]; call: AiCallRecord | null }> {
  if (!pairs.length) return { verdicts: [], call: null };
  const startedAt = Date.now();
  const { output, usage, providerMetadata, response } = await generateText({
    model: tutor().model("reason"),
    output: Output.object({ schema: sameIdeaJudgements }),
    providerOptions: { google: { thinkingConfig: { thinkingLevel: "low" } } },
    prompt: sameIdeaPrompt(pairs),
  });
  const byPair = new Map(output.judgements.map((j) => [j.pair, j]));
  const verdicts = pairs.map(({ a, b }, i): SameIdeaInput => {
    const j = byPair.get(i + 1);
    return { aId: a.id, bId: b.id, by: "model", verdict: j?.verdict ?? "unsure", grain: j?.grain ?? "same" };
  });
  return { verdicts, call: { model: response.modelId ?? tutor().modelId("reason"), latencyMs: latencySince(startedAt), ...usageFromCall({ usage, providerMetadata }) } };
}
