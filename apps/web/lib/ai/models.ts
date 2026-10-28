import "server-only";
import { createGoogleGenerativeAI, type GoogleLanguageModelOptions } from "@ai-sdk/google";

/**
 * One place decides which model does what. Gemini is chosen because it can
 * watch a YouTube video directly — Broadly sees demonstrations, diagrams and
 * code on screen, not just a transcript.
 */
const google = createGoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });

export const MODEL_IDS = {
  /** Watches the resource. Multimodal, long context. */
  understand: process.env.BROADLY_MODEL_UNDERSTAND ?? "gemini-3.8-flash",
  /** Builds the outcome plan and assesses evidence. Reasoning matters. */
  reason: process.env.BROADLY_MODEL_REASON ?? "gemini-3.8-flash",
  /** Conversational coach. Latency matters most. */
  coach: process.env.BROADLY_MODEL_COACH ?? "gemini-3.8-flash",
  /** Gap-Closing Finder: searches, then quickly watches a few hits. Cheap and focused. */
  find: process.env.BROADLY_MODEL_FIND ?? "gemini-3.8-flash",
} as const;

export const models = {
  understand: google(MODEL_IDS.understand),
  reason: google(MODEL_IDS.reason),
  coach: google(MODEL_IDS.coach),
  find: google(MODEL_IDS.find),
};

/**
 * Embeds concepts for Same Idea checks (background, never on the learner's
 * path). Changing it means re-embedding every concept: spaces don't mix.
 */
export const EMBEDDING_MODEL_ID = process.env.BROADLY_MODEL_EMBED ?? "gemini-embedding-2";
export const embeddingModel = google.embedding(EMBEDDING_MODEL_ID);

/** Gemini's Google Search grounding. The tool must be registered as `google_search`. */
export const searchTools = { google_search: google.tools.googleSearch({}) };

/**
 * Thinking out loud. The browser streams to the live model directly, with a
 * short-lived token minted per section; the file model is the fallback when
 * the live socket fails.
 */
export const TRANSCRIBE_MODEL_IDS = {
  live: process.env.BROADLY_MODEL_TRANSCRIBE_LIVE ?? "gemini-3.5-transcribe-live",
  file: process.env.BROADLY_MODEL_TRANSCRIBE_FILE ?? "gemini-3.5-transcribe",
} as const;
export const fileTranscriptionModel = google.transcription(TRANSCRIBE_MODEL_IDS.file);

export function googleOptions(options: GoogleLanguageModelOptions) {
  return { google: options };
}
