import "server-only";
import { db } from "@/lib/db";
import { mintLiveGrant, transcribeClip, type LiveGrant } from "@/lib/ai/voice";
import { wavSeconds } from "@/lib/voice/live";
import { LearningError, recordEvent } from "./service";
import { admitSpeaking, FALLBACK_MAX_SECONDS, vocabularyFor } from "./speaking";
import { beginSpeaking, fileSpeaking, openSpeaking, speakingSecondsUsed } from "./speaking-store";

type SpeakingLearner = { id: string; isOwner: boolean; isGuest: boolean };

export type Listening = { id: string; grantSeconds: number; live: LiveGrant | null };

/**
 * Start listening for one section. Admits against the speaking minutes, then
 * mints a live token for the section's vocabulary. When minting fails the
 * section still listens, and the browser falls back to the file transcriber.
 */
export async function startListening(learner: SpeakingLearner, terms: string[]): Promise<Listening> {
  const now = new Date();
  const used = learner.isOwner ? 0 : await speakingSecondsUsed(db, learner.id, now);
  const admission = admitSpeaking({ isOwner: learner.isOwner, isGuest: learner.isGuest, usedSeconds: used });
  if (!admission.ok) {
    if (admission.reason === "minutes") await recordEvent(learner.id, "SpeakingMinutesReached", { usedSeconds: used });
    throw new LearningError(admission.message, admission.reason === "guest" ? 403 : 429);
  }
  const vocabulary = vocabularyFor(terms);
  let live: LiveGrant | null = null;
  try {
    live = await mintLiveGrant(vocabulary, admission.grantSeconds);
  } catch (err) {
    console.error("live transcription token failed; the section falls back to the file transcriber", err);
  }
  const id = await beginSpeaking(db, { learnerId: learner.id, mode: live ? "live" : "file", grantSeconds: admission.grantSeconds, vocabulary, now });
  return { id, grantSeconds: admission.grantSeconds, live };
}

/** File a section when the learner moves on, charging the seconds it listened. */
export async function fileListening(learnerId: string, id: string, reportedSeconds: number | null): Promise<void> {
  await fileSpeaking(db, { learnerId, id, reportedSeconds, now: new Date() });
}

/**
 * The fallback: transcribe a section's clip with the file model and file the
 * section at the clip's length. The clip is held only for this request; it is
 * never stored, logged or sent anywhere but the transcriber.
 */
export async function transcribeFallback(learnerId: string, id: string, wav: Uint8Array): Promise<string> {
  const row = await openSpeaking(db, learnerId, id);
  if (!row) throw new LearningError("That listening has already been filed.", 409);
  const seconds = wavSeconds(wav);
  if (seconds == null) throw new LearningError("That recording didn't come through. Typing works just the same.", 400);
  if (seconds > Math.min(row.grantSeconds, FALLBACK_MAX_SECONDS) + 1) throw new LearningError("That recording is longer than this section allows.", 413);
  const text = await transcribeClip(wav, row.vocabulary);
  await fileSpeaking(db, { learnerId, id, reportedSeconds: seconds, now: new Date(), mode: "file" });
  return text;
}
