/**
 * Thinking out loud: the speaking-minutes allowance, how a section's listening
 * is charged, the vocabulary a section listens for, and how spoken phrases
 * join the thinking box. Speaking keeps its own daily allowance, outside the
 * dollar pool for teaching. Pure: no clock, no DB, safe in the browser.
 *
 * Source: docs/research/spoken-thinking-capture.md on `research/spoken-thinking-capture`.
 */

/** Speaking seconds per learner per rolling 24 hours (about $0.27 a day live, at ~$0.009/min). */
export const SPEAKING_DAILY_SECONDS = 30 * 60;

/** One live transcription session lasts at most ten minutes, so one section is granted at most this. */
export const SECTION_MAX_SECONDS = 10 * 60;

/** Below this, a grant isn't worth opening a microphone for. */
const MIN_GRANT_SECONDS = 15;

/** Silences at least this long are marked in the text the coach reads. */
export const PAUSE_MARK_MS = 3000;

/** The fallback clip is sent whole in one request, so it's kept short: 120 s of 16 kHz PCM16 is about 3.8 MB. */
export const FALLBACK_MAX_SECONDS = 120;

export const SPEAKING_SPENT_MESSAGE =
  "You've used today's speaking minutes. Typing works just the same, and the minutes come back through the day.";
export const SPEAKING_GUEST_MESSAGE = "Thinking out loud needs an account. Sign in with Google and you can talk it through.";

export type SpeakingAdmission = { ok: true; grantSeconds: number } | { ok: false; reason: "minutes" | "guest"; message: string };

/** Whether a section may listen, and for how long. */
export function admitSpeaking(input: { isOwner: boolean; isGuest: boolean; usedSeconds: number }): SpeakingAdmission {
  if (input.isOwner) return { ok: true, grantSeconds: SECTION_MAX_SECONDS };
  if (input.isGuest) return { ok: false, reason: "guest", message: SPEAKING_GUEST_MESSAGE };
  const left = Math.floor(SPEAKING_DAILY_SECONDS - input.usedSeconds);
  if (left < MIN_GRANT_SECONDS) return { ok: false, reason: "minutes", message: SPEAKING_SPENT_MESSAGE };
  return { ok: true, grantSeconds: Math.min(SECTION_MAX_SECONDS, left) };
}

/**
 * The seconds a filed section is charged: what the browser reports, but never
 * more than was granted or than has passed since the grant. A section never
 * filed (a closed tab) is charged the time passed, up to its grant.
 */
export function chargedSeconds(input: { grantSeconds: number; reportedSeconds: number | null; startedAt: Date; now: Date }): number {
  const elapsed = Math.max(0, (input.now.getTime() - input.startedAt.getTime()) / 1000);
  const claimed = input.reportedSeconds ?? elapsed;
  return Math.ceil(Math.max(0, Math.min(claimed, elapsed, input.grantSeconds)));
}

const STOP = new Set(
  "a about above after again all also an and any are as at be because been before being between both but by can could did do does doing down during each few for from further had has have having here how i if in into is it its just like more most no nor not now of off on once only or other our out over own same should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours".split(
    " ",
  ),
);

/**
 * Up to 100 terms to bias transcription towards (Gemini's custom vocabulary
 * works best at 100 or fewer): each short source whole (a stop's label, an
 * outcome), then the distinctive words of the longer ones (the question, the Fact).
 */
export function vocabularyFor(sources: readonly string[], max = 100): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const add = (t: string) => {
    const term = t.trim().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}²³⁻₀-₉]+$/gu, "");
    const key = term.toLowerCase();
    if (!term || seen.has(key) || out.length >= max) return;
    seen.add(key);
    out.push(term);
  };
  const clean = sources.map((s) => s.trim()).filter(Boolean);
  for (const s of clean) if (s.split(/\s+/).length <= 4) add(s);
  for (const s of clean)
    for (const word of s.split(/[\s,;:!?()"“”]+/)) {
      const w = word.replace(/[.'’]+$/, "");
      if (w.length < 3 && !/[\p{N}²³]/u.test(w)) continue;
      if (STOP.has(w.toLowerCase())) continue;
      add(w);
    }
  return out;
}

/** A spoken phrase added to the thinking box, with a pause marker before it when the learner paused long enough. */
export function joinSpoken(box: string, phrase: string, pauseMs: number): string {
  const text = phrase.trim();
  if (!text) return box;
  const before = box.trimEnd();
  if (!before) return text;
  const mark = pauseMs >= PAUSE_MARK_MS ? `…(${Math.round(pauseMs / 1000)}s)… ` : "";
  return `${before} ${mark}${text}`;
}
