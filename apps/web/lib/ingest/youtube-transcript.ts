import { YoutubeTranscript, type TranscriptResponse } from "youtube-transcript";
import type { TranscriptSegment } from "./types.js";

export type TranscriptResult =
  | { available: true; segments: TranscriptSegment[] }
  | { available: false; reason: string };

export async function fetchYouTubeTranscript(videoId: string): Promise<TranscriptResult> {
  try {
    const raw: TranscriptResponse[] = await YoutubeTranscript.fetchTranscript(videoId);
    if (!raw || raw.length === 0) {
      return { available: false, reason: "Transcript returned empty" };
    }
    const segments: TranscriptSegment[] = raw.map((cue) => ({
      text: cue.text,
      startSeconds: cue.offset / 1000,
      durationSeconds: cue.duration / 1000,
    }));
    return { available: true, segments };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (
      message.includes("Transcript is disabled") ||
      message.includes("No transcript") ||
      message.includes("Could not find") ||
      message.includes("subtitles")
    ) {
      return { available: false, reason: "No transcript available for this video" };
    }
    throw err;
  }
}

export function durationFromSegments(segments: TranscriptSegment[]): number | null {
  if (segments.length === 0) return null;
  const last = segments[segments.length - 1];
  if (!last) return null;
  return Math.ceil(last.startSeconds + last.durationSeconds);
}
