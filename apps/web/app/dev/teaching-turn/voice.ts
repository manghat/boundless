"use client";
/**
 * PROTOTYPE (throwaway). Voice for the thinking box, wired the way the #165
 * spike proved: the server mints a Gemini ephemeral token (token/route.ts),
 * the browser opens the v1alpha `BidiGenerateContentConstrained` socket with
 * it and streams 16 kHz PCM16. If anything fails, or "mock" is chosen, a
 * canned sentence is "spoken" word by word so the UI can still be judged.
 */
import { useCallback, useEffect, useRef, useState } from "react";

export type VoiceState = "idle" | "connecting" | "listening" | "mock" | "error";

const WORKLET = `
class Down extends AudioWorkletProcessor {
  constructor(){ super(); this.buf=[]; this.pos=0; }
  process(inputs){
    const ch = inputs[0][0]; if(!ch) return true;
    const ratio = sampleRate/16000;
    for (let i=0;i<ch.length;i++){
      this.pos += 1;
      if (this.pos >= ratio){ this.pos -= ratio; this.buf.push(Math.max(-1,Math.min(1,ch[i]))); }
    }
    if (this.buf.length >= 1600){
      const out = new Int16Array(this.buf.length);
      for (let i=0;i<out.length;i++) out[i] = this.buf[i]<0 ? this.buf[i]*0x8000 : this.buf[i]*0x7fff;
      this.port.postMessage(out.buffer, [out.buffer]); this.buf = [];
    }
    return true;
  }
}
registerProcessor('down', Down);
`;

const MOCK_LINE = "I think it picks the biggest score, but then the others would just be zero, and that feels wrong";

function b64(buf: ArrayBuffer) {
  let s = "";
  const b = new Uint8Array(buf);
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]!);
  return btoa(s);
}

export function useVoice({ vocab, mode, onFinal }: { vocab: string[]; mode: "live" | "mock"; onFinal: (text: string) => void }) {
  const [state, setState] = useState<VoiceState>("idle");
  const [interim, setInterim] = useState("");
  const [paused, setPaused] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const ref = useRef<{ ws?: WebSocket; ctx?: AudioContext; stream?: MediaStream; timer?: ReturnType<typeof setInterval>; tick?: ReturnType<typeof setInterval> }>({});
  const onFinalRef = useRef(onFinal);
  useEffect(() => {
    onFinalRef.current = onFinal;
  });

  const cleanup = useCallback(() => {
    const r = ref.current;
    if (r.timer) clearInterval(r.timer);
    if (r.tick) clearInterval(r.tick);
    r.stream?.getTracks().forEach((t) => t.stop());
    r.ctx?.close().catch(() => {});
    ref.current = {};
    setInterim("");
    setPaused(false);
    setSeconds(0);
  }, []);

  const startMock = useCallback(
    (why?: string) => {
      setNote(why ?? "Mock voice: nothing is being recorded.");
      setState("mock");
      const words = MOCK_LINE.split(" ");
      let i = 0;
      ref.current.timer = setInterval(() => {
        i++;
        setInterim(words.slice(0, i).join(" "));
        if (i >= words.length) {
          clearInterval(ref.current.timer);
          onFinalRef.current(MOCK_LINE);
          cleanup();
          setState("idle");
        }
      }, 170);
    },
    [cleanup],
  );

  const stop = useCallback(() => {
    const r = ref.current;
    if (r.ws && r.ws.readyState === WebSocket.OPEN) {
      try {
        r.ws.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }));
      } catch {}
      r.stream?.getTracks().forEach((t) => t.stop());
      // let the trailing transcript land before closing
      setTimeout(() => {
        r.ws?.close();
        cleanup();
        setState("idle");
      }, 1400);
      return;
    }
    cleanup();
    setState("idle");
  }, [cleanup]);

  const start = useCallback(async () => {
    if (mode === "mock") return startMock();
    setState("connecting");
    setNote(null);
    try {
      const res = await fetch("/dev/teaching-turn/token", { method: "POST", body: JSON.stringify({ vocab }) });
      if (!res.ok) throw new Error(`token ${res.status}`);
      const { token, url, setup } = await res.json();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const ctx = new AudioContext();
      const blob = URL.createObjectURL(new Blob([WORKLET], { type: "application/javascript" }));
      await ctx.audioWorklet.addModule(blob);
      const src = ctx.createMediaStreamSource(stream);
      const node = new AudioWorkletNode(ctx, "down");
      src.connect(node);
      const ws = new WebSocket(`${url}?access_token=${encodeURIComponent(token)}`);
      ref.current = { ws, ctx, stream };
      let ready = false;
      node.port.onmessage = (e) => {
        if (ready && ws.readyState === WebSocket.OPEN)
          ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(e.data), mimeType: "audio/pcm;rate=16000" } } }));
      };
      ws.onopen = () => ws.send(JSON.stringify({ setup }));
      ws.onmessage = async (e) => {
        const raw = typeof e.data === "string" ? e.data : await (e.data as Blob).text();
        const m = JSON.parse(raw);
        if (m.setupComplete) {
          ready = true;
          setState("listening");
          ref.current.tick = setInterval(() => setSeconds((x) => x + 1), 1000);
        }
        const sc = m.serverContent;
        if (sc?.interimInputTranscription?.text) setInterim(sc.interimInputTranscription.text);
        if (sc?.inputTranscription?.text) {
          onFinalRef.current(sc.inputTranscription.text);
          setInterim("");
        }
        if (m.voiceActivity?.type === "ACTIVITY_END") setPaused(true);
        if (m.voiceActivity?.type === "ACTIVITY_START") setPaused(false);
      };
      ws.onerror = () => {
        cleanup();
        startMock("The live socket failed, so this is the mock voice.");
      };
      ws.onclose = () => {
        if (!ready) {
          cleanup();
          startMock("The live socket closed early, so this is the mock voice.");
        }
      };
    } catch (err) {
      cleanup();
      startMock(`Live voice unavailable (${(err as Error).message}); using the mock voice.`);
    }
  }, [mode, vocab, cleanup, startMock]);

  useEffect(() => cleanup, [cleanup]);

  return { state, interim, paused, note, seconds, start, stop };
}
