/**
 * The wire format for thinking out loud: Gemini Live transcription messages
 * (`gemini-3.5-transcribe-live`) and the 16 kHz PCM16 audio both paths take.
 * Pure, safe in the browser and on the server.
 */

export const SAMPLE_RATE = 16_000;

export type LiveEvent = { kind: "ready" } | { kind: "interim"; text: string } | { kind: "final"; text: string } | { kind: "error"; message: string };

/** What one server message means for the thinking box. */
export function parseLiveMessage(raw: string): LiveEvent[] {
  let m: {
    setupComplete?: unknown;
    error?: { message?: string };
    serverContent?: { interimInputTranscription?: { text?: string }; inputTranscription?: { text?: string } };
    inputTranscription?: { text?: string };
  };
  try {
    m = JSON.parse(raw);
  } catch {
    return [];
  }
  const out: LiveEvent[] = [];
  if (m.setupComplete != null) out.push({ kind: "ready" });
  if (m.error != null) out.push({ kind: "error", message: m.error.message ?? "Live transcription failed" });
  const interim = m.serverContent?.interimInputTranscription?.text;
  if (interim) out.push({ kind: "interim", text: interim });
  const final = (m.serverContent?.inputTranscription ?? m.inputTranscription)?.text;
  if (final) out.push({ kind: "final", text: final });
  return out;
}

function base64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/** One chunk of microphone audio, as the live socket takes it. */
export function audioMessage(pcm: Int16Array): string {
  const bytes = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  return JSON.stringify({ realtimeInput: { audio: { data: base64(bytes), mimeType: `audio/pcm;rate=${SAMPLE_RATE}` } } });
}

/** The chunks as one 16 kHz mono PCM16 WAV, for the file transcriber. */
export function encodeWav(chunks: readonly Int16Array[]): ArrayBuffer {
  const samples = chunks.reduce((n, c) => n + c.length, 0);
  const buf = new ArrayBuffer(44 + samples * 2);
  const v = new DataView(buf);
  const str = (at: number, s: string) => [...s].forEach((ch, i) => v.setUint8(at + i, ch.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + samples * 2, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, SAMPLE_RATE, true);
  v.setUint32(28, SAMPLE_RATE * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, samples * 2, true);
  let at = 44;
  for (const c of chunks) for (const s of c) (v.setInt16(at, s, true), (at += 2));
  return buf;
}

/** A WAV's duration from its own header, or null when it isn't one this module wrote. */
export function wavSeconds(bytes: Uint8Array): number | null {
  if (bytes.byteLength < 44) return null;
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = (at: number) => String.fromCharCode(...bytes.subarray(at, at + 4));
  if (tag(0) !== "RIFF" || tag(8) !== "WAVE" || tag(36) !== "data") return null;
  const byteRate = v.getUint32(28, true);
  if (!byteRate) return null;
  return Math.min(v.getUint32(40, true), bytes.byteLength - 44) / byteRate;
}
