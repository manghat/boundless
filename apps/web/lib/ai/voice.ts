import "server-only";
import { transcribe } from "ai";
import { fileTranscriptionModel, TRANSCRIBE_MODEL_IDS } from "./models";

const BASE = "https://generativelanguage.googleapis.com";
const LIVE_PATH = "ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained";

/** Seconds the browser has to open its socket once a token is minted. */
const OPEN_WINDOW_SECONDS = 60;

/** What the browser needs to listen live: the socket URL (token included) and the setup message to send first. */
export type LiveGrant = { url: string; setup: Record<string, unknown> };

/**
 * Mint a v1alpha ephemeral token for one section, locked to the live
 * transcription model, verbatim mode and this section's vocabulary. Usable
 * once, and only for the seconds granted: the API key never reaches the browser.
 * Spike (#202): the browser connects to `gemini-3.5-transcribe-live` with it directly, no relay.
 */
export async function mintLiveGrant(vocabulary: string[], grantSeconds: number): Promise<LiveGrant> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  const setup = {
    model: `models/${TRANSCRIBE_MODEL_IDS.live}`,
    inputAudioTranscription: { mode: "VERBATIM", ...(vocabulary.length ? { customVocabulary: vocabulary } : {}) },
  };
  const now = Date.now();
  const res = await fetch(`${BASE}/v1alpha/auth_tokens`, {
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

/** The fallback: one WAV clip through the file transcriber, verbatim, with the same vocabulary. The audio is not kept. */
export async function transcribeClip(wav: Uint8Array, vocabulary: string[]): Promise<string> {
  const { text } = await transcribe({
    model: fileTranscriptionModel,
    audio: wav,
    providerOptions: { google: { mode: "VERBATIM", ...(vocabulary.length ? { customVocabulary: vocabulary } : {}) } },
  });
  return text.trim();
}
