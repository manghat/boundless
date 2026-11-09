import "server-only";
import { tutor } from "@/lib/ai/tutor";
import { embedIdeas, judgeSameIdeas } from "@/lib/ai/same-idea";
import { SAME_IDEA_PROMPT_VERSION } from "@/lib/ai/prompts";
import type { CommonGroundOps } from "@/lib/learning/common-ground-store";

/**
 * Common Ground's model operations: the Same Idea embedder and judge, so
 * Common Ground's floors and verdicts mean what Same Idea's do. Calls are
 * recorded by the store as `common-ground` usage, tied to no learner.
 */
export function commonGroundOps(): CommonGroundOps {
  return {
    embeddingModel: tutor().embeddingId,
    judgeModel: tutor().modelId("reason"),
    promptVersion: SAME_IDEA_PROMPT_VERSION,
    embed: (ideas) => embedIdeas(ideas),
    judge: (pairs) => judgeSameIdeas(pairs),
  };
}
