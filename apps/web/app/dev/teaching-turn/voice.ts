"use client";
/**
 * PROTOTYPE (throwaway). Voice for the thinking box, wired the way the #165
 * spike proved: the server mints a Gemini ephemeral token (token/route.ts),
 * the browser opens the v1alpha `BidiGenerateContentConstrained` socket with
 * it and streams 16 kHz PCM16.
 *
 * Think-out-loud: with `auto`, a section starts listening as it appears, and
 * progressing (Enter, a button, auto-advance) calls `voiceHub.commit()` first,
 * which files whatever is mid-sentence into the thinking and stops. A canned
 * "mock voice" exists only when the toggle says mock, or when the person taps
 * the mic after live failed; auto never falls back to it on its own.
 */
import { useCallback, useEffect, useRef, useState } from "react";

export type VoiceState = "idle" | "connecting" | "listening" | "mock" | "error";

/** Lets code outside the box (submit, next) flush the active voice session first. */
export const voiceHub = {
  active: null as null | (() => void),
  commit() {
    this.active?.();
  },
};

let micDenied = false;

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

type Handles = { ws?: WebSocket; ctx?: AudioContext; stream?: MediaStream; timer?: ReturnType<typeof setInterval>; tick?: ReturnType<typeof setInterval> };

export function useVoice({ vocab, mode, onFinal }: { vocab: string[]; mode: "live" | "mock"; onFinal: (text: string) => void }) {
  const [state, setState] = useState<VoiceState>("idle");
  const [interim, setInterim] = useState("");
  const [paused, setPaused] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const h = useRef<Handles>({});
  const gen = useRef(0);
  const interimRef = useRef("");
  const onFinalRef = useRef(onFinal);
  useEffect(() => {
    onFinalRef.current = onFinal;
  });

  const teardown = useCallback(() => {
    gen.current++; // abandons any start still awaiting the network or the mic
    const r = h.current;
    if (r.timer) clearInterval(r.timer);
    if (r.tick) clearInterval(r.tick);
    r.stream?.getTracks().forEach((t) => t.stop());
    r.ctx?.close().catch(() => {});
    try {
      r.ws?.close();
    } catch {}
    h.current = {};
    interimRef.current = "";
    setInterim("");
    setPaused(false);
    setSeconds(0);
  }, []);

  /** File whatever is mid-sentence into the thinking, then stop. Synchronous, so a submit right after sees it. */
  const commitAndStop = useCallback(() => {
    const pending = interimRef.current.trim();
    if (pending) onFinalRef.current(pending);
    teardown();
    setState("idle");
    if (voiceHub.active === commitAndStop) voiceHub.active = null;
  }, [teardown]);

  const startMock = useCallback(
    (why?: string) => {
      setNote(why ?? "Mock voice: nothing is being recorded.");
      setState("mock");
      const words = MOCK_LINE.split(" ");
      let i = 0;
      h.current.timer = setInterval(() => {
        i++;
        interimRef.current = words.slice(0, i).join(" ");
        setInterim(interimRef.current);
        if (i >= words.length) {
          clearInterval(h.current.timer);
          onFinalRef.current(MOCK_LINE);
          teardown();
          setState("idle");
        }
      }, 170);
    },
    [teardown],
  );

  const start = useCallback(
    async ({ auto = false }: { auto?: boolean } = {}) => {
      if (mode === "mock") return startMock();
      if (auto && micDenied) {
        setState("error");
        setNote("The mic is blocked, so typing it is. You can allow it in the browser and tap the mic.");
        return;
      }
      const my = ++gen.current;
      setState("connecting");
      setNote(null);
      const fail = (why: string) => {
        if (my !== gen.current) return;
        teardown();
        if (auto) {
          setState("error");
          setNote(why);
        } else startMock(`${why} Using the mock voice.`);
      };
      try {
        const res = await fetch("/dev/teaching-turn/token", { method: "POST", body: JSON.stringify({ vocab }) });
        if (!res.ok) throw new Error(`token ${res.status}`);
        const { token, url, setup } = await res.json();
        if (my !== gen.current) return;
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        } catch (e) {
          if ((e as Error).name === "NotAllowedError") micDenied = true;
          throw e;
        }
        if (my !== gen.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const ctx = new AudioContext();
        await ctx.resume();
        const blob = URL.createObjectURL(new Blob([WORKLET], { type: "application/javascript" }));
        await ctx.audioWorklet.addModule(blob);
        if (my !== gen.current) {
          stream.getTracks().forEach((t) => t.stop());
          ctx.close().catch(() => {});
          return;
        }
        const src = ctx.createMediaStreamSource(stream);
        const node = new AudioWorkletNode(ctx, "down");
        src.connect(node);
        const ws = new WebSocket(`${url}?access_token=${encodeURIComponent(token)}`);
        h.current = { ws, ctx, stream };
        let ready = false;
        node.port.onmessage = (e) => {
          if (ready && ws.readyState === WebSocket.OPEN)
            ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(e.data), mimeType: "audio/pcm;rate=16000" } } }));
        };
        ws.onopen = () => ws.send(JSON.stringify({ setup }));
        ws.onmessage = async (e) => {
          if (my !== gen.current) return;
          const raw = typeof e.data === "string" ? e.data : await (e.data as Blob).text();
          const m = JSON.parse(raw);
          if (m.setupComplete) {
            ready = true;
            setState("listening");
            voiceHub.active = commitAndStop;
            h.current.tick = setInterval(() => setSeconds((x) => x + 1), 1000);
          }
          const sc = m.serverContent;
          if (sc?.interimInputTranscription?.text) {
            interimRef.current = sc.interimInputTranscription.text;
            setInterim(interimRef.current);
          }
          if (sc?.inputTranscription?.text) {
            interimRef.current = "";
            setInterim("");
            onFinalRef.current(sc.inputTranscription.text);
          }
          if (m.voiceActivity?.type === "ACTIVITY_END") setPaused(true);
          if (m.voiceActivity?.type === "ACTIVITY_START") setPaused(false);
        };
        ws.onerror = () => fail("The live socket failed.");
        ws.onclose = () => {
          if (!ready) fail("The live socket closed early.");
        };
      } catch (err) {
        fail(`Live voice unavailable (${(err as Error).message}).`);
      }
    },
    [mode, vocab, teardown, startMock, commitAndStop],
  );

  // Leaving the section files what's pending and lets go of the mic.
  useEffect(
    () => () => {
      if (voiceHub.active === commitAndStop) voiceHub.active = null;
      const pending = interimRef.current.trim();
      if (pending) onFinalRef.current(pending);
      teardown();
    },
    [commitAndStop, teardown],
  );

  return { state, interim, paused, note, seconds, start, stop: commitAndStop };
}
