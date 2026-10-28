import "server-only";
import type { EmbeddingModel, LanguageModel, ToolSet, TranscriptionModel } from "ai";
import {
  EMBEDDING_MODEL_ID,
  MODEL_IDS,
  embeddingModel,
  fileTranscriptionModel,
  mintLiveGrant,
  models,
  searchTools,
  type LiveGrant,
} from "@/lib/ai/models";

export type TutorRole = keyof typeof MODEL_IDS;
export type { LiveGrant };

/**
 * The one door to a model. Every coach, planner, video understanding, finder,
 * evidence and transcription call asks the tutor for the model that plays its
 * role, so tests can swap the whole thing for the AI SDK's mock model (see
 * `lib/ai/testing.ts`).
 */
export type Tutor = {
  model(role: TutorRole): LanguageModel;
  /** The model id recorded alongside what a role produced. */
  modelId(role: TutorRole): string;
  /** Web search grounding the finder can call. */
  searchTools: ToolSet;
  /** Embeds ideas for Same Idea checks. */
  embedding: EmbeddingModel;
  /** The embedding model id, stored with each embedding so a model change re-embeds. */
  embeddingId: string;
  /** Thinking out loud's fallback: transcribes one recorded clip. */
  transcription: TranscriptionModel;
  /** Thinking out loud live: a short-lived grant the browser uses to stream to the live transcriber. */
  liveGrant(vocabulary: string[], grantSeconds: number): Promise<LiveGrant>;
};

const gemini: Tutor = {
  model: (role) => models[role],
  modelId: (role) => MODEL_IDS[role],
  searchTools,
  embedding: embeddingModel,
  embeddingId: EMBEDDING_MODEL_ID,
  transcription: fileTranscriptionModel,
  liveGrant: mintLiveGrant,
};

let override: Tutor | null = null;

export function tutor(): Tutor {
  return override ?? gemini;
}

/** Test seam: replace the tutor (null restores Gemini). Prefer the helpers in `lib/ai/testing.ts`. */
export function setTutor(next: Tutor | null) {
  override = next;
}

export { googleOptions } from "@/lib/ai/models";
