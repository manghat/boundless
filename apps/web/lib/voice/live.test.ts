import { describe, expect, it } from "vitest";
import { audioMessage, encodeWav, parseLiveMessage, wavSeconds } from "./live";

describe("parseLiveMessage", () => {
  it("reads the session being ready", () => {
    expect(parseLiveMessage('{"setupComplete":{}}')).toEqual([{ kind: "ready" }]);
  });

  it("reads live interim words and a finished phrase", () => {
    expect(parseLiveMessage('{"serverContent":{"interimInputTranscription":{"text":"so the der"}}}')).toEqual([{ kind: "interim", text: "so the der" }]);
    expect(parseLiveMessage('{"serverContent":{"inputTranscription":{"text":"so the derivative is 2x."}}}')).toEqual([
      { kind: "final", text: "so the derivative is 2x." },
    ]);
  });

  it("reads an error from Google", () => {
    expect(parseLiveMessage('{"error":{"message":"quota"}}')).toEqual([{ kind: "error", message: "quota" }]);
  });

  it("ignores what it doesn't need, and junk", () => {
    expect(parseLiveMessage('{"serverContent":{"speechState":"SPEAKING"}}')).toEqual([]);
    expect(parseLiveMessage("not json")).toEqual([]);
  });
});

describe("audioMessage", () => {
  it("wraps 16 kHz PCM16 as a realtime input message", () => {
    const m = JSON.parse(audioMessage(new Int16Array([1, -1])));
    expect(m.realtimeInput.audio.mimeType).toBe("audio/pcm;rate=16000");
    expect(m.realtimeInput.audio.data).toBe("AQD//w==");
  });
});

describe("encodeWav", () => {
  it("writes a 16 kHz mono PCM16 WAV whose length gives its duration", () => {
    const wav = encodeWav([new Int16Array(16000), new Int16Array(8000)]);
    const bytes = new Uint8Array(wav);
    expect(new TextDecoder().decode(bytes.slice(0, 4))).toBe("RIFF");
    expect(new TextDecoder().decode(bytes.slice(8, 12))).toBe("WAVE");
    expect(bytes.byteLength).toBe(44 + 24000 * 2);
    expect(wavSeconds(bytes)).toBe(1.5);
  });

  it("isn't a WAV it can time when the header is wrong", () => {
    expect(wavSeconds(new Uint8Array(100))).toBeNull();
  });
});
