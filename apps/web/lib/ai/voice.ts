import "server-only";
import { transcribe } from "ai";
import { tutor, type LiveGrant } from "@/lib/ai/tutor";

export type { LiveGrant };

/**
 * A live grant for one section: the browser streams straight to the live
 * transcriber, verbatim, with this section's vocabulary, for the seconds granted.
 */
export function mintLiveGrant(vocabulary: string[], grantSeconds: number): Promise<LiveGrant> {
  return tutor().liveGrant(vocabulary, grantSeconds);
}

/** The fallback: one WAV clip through the file transcriber, verbatim, with the same vocabulary. The audio is not kept. */
export async function transcribeClip(wav: Uint8Array, vocabulary: string[]): Promise<string> {
  const { text } = await transcribe({
    model: tutor().transcription,
    audio: wav,
    providerOptions: { google: { mode: "VERBATIM", ...(vocabulary.length ? { customVocabulary: vocabulary } : {}) } },
  });
  return text.trim();
}
