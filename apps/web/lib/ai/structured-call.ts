import "server-only";
import { generateText, Output } from "ai";
import type { z } from "zod";
import { tutor } from "@/lib/ai/tutor";
import { latencySince, usageFromCall, type AiCallRecord } from "@/lib/learning/cost";

/**
 * One named, structured call on the reason role, its usage reported to
 * `record` so the caller can meter it. The Untangle's tutor and the
 * evaluation harness's persona and grader all call the model this way.
 */
export async function structuredCall<T>(input: {
  name: string;
  schema: z.ZodType<T>;
  prompt: string;
  thinking?: "low" | "medium";
  record: (call: AiCallRecord) => Promise<void> | void;
}): Promise<T> {
  const startedAt = Date.now();
  const { output, usage, providerMetadata } = await generateText({
    model: tutor().model("reason"),
    output: Output.object({ schema: input.schema, name: input.name }),
    providerOptions: { google: { thinkingConfig: { thinkingLevel: input.thinking ?? "low" } } },
    prompt: input.prompt,
  });
  await input.record({ model: tutor().modelId("reason"), name: input.name, latencyMs: latencySince(startedAt), ...usageFromCall({ usage, providerMetadata }) });
  return output;
}
