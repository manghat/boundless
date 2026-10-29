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

const LIVE_PATH = "ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained";

/** Seconds the browser has to open its socket once a token is minted. */
const OPEN_WINDOW_SECONDS = 60;

/** What the browser needs to listen live: the socket URL (token included) and the setup message to send first. */
export type LiveGrant = { url: string; setup: Record<string, unknown> };

/**
 * Mint a v1alpha ephemeral token for one section, locked to the live
 * transcription model, verbatim mode and this section's vocabulary. Usable
 * once, and only for the seconds granted: the API key never reaches the browser.
 * Spike (#202): the browser connects to the live model with it directly, no relay.
 */
export async function mintLiveGrant(vocabulary: string[], grantSeconds: number): Promise<LiveGrant> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  const setup = {
    model: `models/${TRANSCRIBE_MODEL_IDS.live}`,
    inputAudioTranscription: { mode: "VERBATIM", ...(vocabulary.length ? { customVocabulary: vocabulary } : {}) },
  };
  const now = Date.now();
  const res = await fetch("https://generativelanguage.googleapis.com/v1alpha/auth_tokens", {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      uses: 1,
      newSessionExpireTime: new Date(now + OPEN_WINDOW_SECONDS * 1000).toISOString(),
      expireTime: new Date(now + (OPEN_WINDOW_SECONDS + grantSeconds) * 1000).toISOString(),
      bidiGenerateContentSetup: setup,
    }),
  });
  if (!res.ok) throw new Error(`Live token request failed: ${res.status}`);
  const { name } = (await res.json()) as { name?: string };
  if (!name) throw new Error("Live token response had no token");
  return { url: `wss://generativelanguage.googleapis.com/${LIVE_PATH}?access_token=${encodeURIComponent(name)}`, setup };
}

export function googleOptions(options: GoogleLanguageModelOptions) {
  return { google: options };
}
