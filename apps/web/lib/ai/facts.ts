import "server-only";
import { generateText, Output } from "ai";
import { z } from "zod";
import { tutor } from "@/lib/ai/tutor";
import { factsPrompt } from "@/lib/ai/prompts";
import { segmentFacts } from "@/lib/ai/understanding";
import type { FactExtraction } from "@/lib/learning/facts";
import type { ResourceUnderstanding } from "@/lib/learning/schemas";

const factExtraction = z.object({
  segments: z
    .array(segmentFacts.extend({ index: z.number().describe("The segment's index, as listed.") }))
    .describe("One entry per listed segment, in order."),
});

export type FactExtractionUsage = { inputTokens: number | null; outputTokens: number | null; cachedTokens: number | null };

/**
 * Read an already-understood video again for its Facts and reasoning chains,
 * against its existing segments and concepts. Used once per video, for
 * understandings from before Facts existed.
 */
export async function extractFacts(
  video: { url: string; title: string; author: string | null; durationSeconds: number | null },
  understanding: ResourceUnderstanding,
): Promise<{ extraction: FactExtraction; usage: FactExtractionUsage; model: string }> {
  const { output, usage } = await generateText({
    model: tutor().model("understand"),
    output: Output.object({ schema: factExtraction }),
    providerOptions: {
      google: { mediaResolution: "MEDIA_RESOLUTION_LOW", thinkingConfig: { thinkingLevel: "low" } },
    },
    messages: [
      {
        role: "user",
        content: [
          { type: "file", data: video.url, mediaType: "video/mp4" },
          { type: "text", text: factsPrompt(video, understanding) },
        ],
      },
    ],
  });
  return {
    extraction: output,
    usage: {
      inputTokens: usage.inputTokens ?? null,
      outputTokens: usage.outputTokens ?? null,
      cachedTokens: usage.inputTokenDetails?.cacheReadTokens ?? null,
    },
    model: tutor().modelId("understand"),
  };
}
