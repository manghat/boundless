"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { FALLBACK_MAX_SECONDS, PAUSE_MARK_MS } from "@/lib/learning/speaking";
import { audioMessage, encodeWav, parseLiveMessage, SAMPLE_RATE } from "@/lib/voice/live";

/**
 * Thinking out loud for one section. Listening starts with the section and is
 * filed when the learner moves on. Live words go straight into the thinking
 * box, which stays editable; if the live socket fails, the section's audio is
 * kept in memory and sent once to the file transcriber when listening stops.
 * Audio is never stored: it lives in this tab until it's transcribed.
 */

type Status = "off" | "starting" | "live" | "recording" | "transcribing";

type Started = { id: string; grantSeconds: number; live: { url: string; setup: Record<string, unknown> } | null };

/** Downsamples the microphone to 16 kHz PCM16 in ~100 ms chunks, with each chunk's loudness. */
const WORKLET = `
class Pcm16 extends AudioWorkletProcessor {
  constructor() { super(); this.step = sampleRate / ${SAMPLE_RATE}; this.pos = 0; this.acc = 0; this.n = 0; this.buf = []; }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    for (let i = 0; i < ch.length; i++) {
      this.acc += ch[i]; this.n++; this.pos++;
      if (this.pos >= this.step) { this.pos -= this.step; this.buf.push(this.acc / this.n); this.acc = 0; this.n = 0; }
    }
    if (this.buf.length >= ${SAMPLE_RATE / 10}) {
      const out = new Int16Array(this.buf.length); let sq = 0;
      for (let i = 0; i < out.length; i++) { const s = Math.max(-1, Math.min(1, this.buf[i])); sq += s * s; out[i] = s < 0 ? s * 0x8000 : s * 0x7fff; }
      this.port.postMessage({ pcm: out, rms: Math.sqrt(sq / out.length) }, [out.buffer]);
      this.buf = [];
    }
    return true;
  }
}
registerProcessor("pcm16", Pcm16);
`;

const SILENCE_RMS = 0.012;
const PREF_KEY = "broadly.thinking-out-loud";

function prefersSpeaking(): boolean {
  try {
    return localStorage.getItem(PREF_KEY) !== "type";
  } catch {
    return true;
  }
}
/** The first-time explainer: seen once on this browser, and reopenable. */
const INTRO_KEY = "broadly.thinking-out-loud.intro";
function introSeen(): boolean {
  try {
    return localStorage.getItem(INTRO_KEY) === "seen";
  } catch {
    return false;
  }
}
function rememberIntro() {
  try {
    localStorage.setItem(INTRO_KEY, "seen");
  } catch {
    // Only a convenience: without storage the explainer just shows again.
  }
}

export const MIC_DENIED_NOTE = "Your browser kept the microphone off, so we'll type this one. Allow the mic for this site in your browser, then tap Speak.";
export const NO_MIC_NOTE = "This browser can't listen here, so typing it is.";

function rememberPreference(speak: boolean) {
  try {
    localStorage.setItem(PREF_KEY, speak ? "speak" : "type");
  } catch {
    // Only a convenience.
  }
}

/** Live listening for a section. `onPhrase` gets each finished phrase and the pause before it. */
export function useThinkingOutLoud({ terms, onPhrase }: { terms: string[]; onPhrase: (text: string, pauseMs: number) => void }) {
  const [status, setStatus] = useState<Status>("off");
  const [interim, setInterim] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [intro, setIntro] = useState(false);
  const session = useRef<{
    started: Started;
    stream: MediaStream;
    ctx: AudioContext;
    ws: WebSocket | null;
    ready: boolean;
    pending: Int16Array[];
    clip: Int16Array[];
    clipSamples: number;
    samples: number;
    silenceMs: number;
    pauseMs: number;
    spoken: boolean;
    fallback: boolean;
  } | null>(null);
  const phrase = useRef(onPhrase);
  phrase.current = onPhrase;
  const termsRef = useRef(terms);
  termsRef.current = terms;
  const stopping = useRef<Promise<void> | null>(null);
  /** False once the section is gone, so a start still in flight lets the microphone go. */
  const alive = useRef(true);
  const starting = useRef(false);

  const release = (s: NonNullable<typeof session.current>) => {
    s.stream.getTracks().forEach((t) => t.stop());
    s.ctx.close().catch(() => {});
  };

  const file = (id: string, secs: number | null, keepalive = false) =>
    fetch(`/api/speaking/${id}`, { method: "POST", keepalive, headers: { "content-type": "application/json" }, body: JSON.stringify({ seconds: secs }) }).catch(() => null);

  const goFallback = useCallback(() => {
    const s = session.current;
    if (!s || s.fallback) return;
    s.fallback = true;
    s.ws?.close();
    s.ws = null;
    s.clip = [...s.pending];
    s.clipSamples = s.pending.reduce((n, c) => n + c.length, 0);
    s.pending = [];
    setInterim("");
    setStatus("recording");
    setNote("Live words aren't coming through, so I'll write it up when you stop.");
  }, []);

  /** Stop listening and file the section. In fallback, the clip is transcribed first. */
  const stop = useCallback(async () => {
    if (stopping.current) return stopping.current;
    const s = session.current;
    if (!s) return;
    stopping.current = (async () => {
      release(s);
      const listened = s.samples / SAMPLE_RATE;
      if (s.fallback) {
        if (s.clipSamples > SAMPLE_RATE / 2) {
          setStatus("transcribing");
          const res = await fetch(`/api/speaking/${s.started.id}/transcribe`, { method: "POST", headers: { "content-type": "audio/wav" }, body: encodeWav(s.clip) }).catch(() => null);
          const body = (await res?.json().catch(() => null)) as { text?: string; error?: string } | null;
          if (body?.text) phrase.current(body.text, 0);
          else setNote(body?.error ?? "I couldn't write that one up. Typing works just the same.");
        } else await file(s.started.id, listened);
        s.clip = [];
      } else {
        if (s.ws?.readyState === WebSocket.OPEN) {
          s.ws.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }));
          // Trailing words land within a moment of the stream ending.
          await new Promise((r) => setTimeout(r, 1200));
          s.ws.close(1000);
        }
        await file(s.started.id, listened);
      }
      session.current = null;
      setInterim("");
      setStatus("off");
    })().finally(() => {
      stopping.current = null;
    });
    return stopping.current;
  }, []);

  const start = useCallback(async () => {
    if (session.current || starting.current) return;
    starting.current = true;
    try {
      await begin();
    } finally {
      starting.current = false;
    }
  }, []);

  const begin = async () => {
    rememberPreference(true);
    setNote(null);
    setStatus("starting");
    const res = await fetch("/api/speaking", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ terms: termsRef.current }) }).catch(() => null);
    const body = (await res?.json().catch(() => null)) as (Started & { error?: string }) | null;
    if (!alive.current) return void (body?.id && file(body.id, 0));
    if (!res?.ok || !body?.id) {
      setStatus("off");
      return setNote(body?.error ?? "Listening isn't available right now. Typing works just the same.");
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
    } catch {
      await file(body.id, 0);
      setStatus("off");
      return setNote(MIC_DENIED_NOTE);
    }
    const ctx = new AudioContext();
    const url = URL.createObjectURL(new Blob([WORKLET], { type: "text/javascript" }));
    const loaded = await ctx.audioWorklet.addModule(url).then(() => true, () => false);
    URL.revokeObjectURL(url);
    if (!alive.current || !loaded) {
      stream.getTracks().forEach((t) => t.stop());
      ctx.close().catch(() => {});
      await file(body.id, 0);
      if (alive.current) {
        setStatus("off");
        setNote(NO_MIC_NOTE);
      }
      return;
    }
    const node = new AudioWorkletNode(ctx, "pcm16");
    const mute = ctx.createGain();
    mute.gain.value = 0;
    ctx.createMediaStreamSource(stream).connect(node).connect(mute).connect(ctx.destination);

    const s = (session.current = {
      started: body,
      stream,
      ctx,
      ws: null as WebSocket | null,
      ready: false as boolean,
      pending: [] as Int16Array[],
      clip: [] as Int16Array[],
      clipSamples: 0,
      samples: 0,
      silenceMs: 0,
      pauseMs: 0,
      spoken: false as boolean,
      fallback: false as boolean,
    });

    node.port.onmessage = (e: MessageEvent<{ pcm: Int16Array; rms: number }>) => {
      if (session.current !== s) return;
      const { pcm, rms } = e.data;
      s.samples += pcm.length;
      setSeconds(Math.floor(s.samples / SAMPLE_RATE));
      const ms = (pcm.length / SAMPLE_RATE) * 1000;
      if (rms < SILENCE_RMS) s.silenceMs += ms;
      else {
        if (s.spoken && s.silenceMs >= PAUSE_MARK_MS) s.pauseMs = Math.max(s.pauseMs, s.silenceMs);
        s.spoken = true;
        s.silenceMs = 0;
      }
      if (s.fallback) {
        s.clip.push(pcm);
        s.clipSamples += pcm.length;
        if (s.clipSamples >= FALLBACK_MAX_SECONDS * SAMPLE_RATE) void stop();
      } else if (s.ready && s.ws?.readyState === WebSocket.OPEN) s.ws.send(audioMessage(pcm));
      else s.pending.push(pcm);
      if (s.samples / SAMPLE_RATE >= s.started.grantSeconds) {
        setNote("That's as long as one section listens. Anything more, type it in.");
        void stop();
      }
    };

    if (!body.live) return goFallback();
    const ws = new WebSocket(body.live.url);
    s.ws = ws;
    setStatus("live");
    ws.onopen = () => ws.send(JSON.stringify({ setup: body.live!.setup }));
    ws.onmessage = async (ev) => {
      const raw = typeof ev.data === "string" ? ev.data : await (ev.data as Blob).text();
      for (const e of parseLiveMessage(raw)) {
        if (e.kind === "ready") {
          s.ready = true;
          for (const c of s.pending) ws.send(audioMessage(c));
          s.pending = [];
        } else if (e.kind === "interim") setInterim(e.text);
        else if (e.kind === "final") {
          setInterim("");
          phrase.current(e.text, s.pauseMs);
          s.pauseMs = 0;
        } else if (e.kind === "error") goFallback();
      }
    };
    ws.onerror = () => goFallback();
    ws.onclose = (e) => {
      if (session.current === s && !stopping.current && e.code !== 1000) goFallback();
    };
  };

  /** Turn listening off for this and later sections; typing carries on. */
  const typeInstead = useCallback(async () => {
    rememberPreference(false);
    await stop();
  }, [stop]);

  /** From the explainer: listen now (the browser asks for the microphone here, with the why on screen). */
  const startFromIntro = useCallback(async () => {
    rememberIntro();
    setIntro(false);
    await start();
  }, [start]);
  /** From the explainer: type this one, and later ones. */
  const typeFromIntro = useCallback(async () => {
    rememberIntro();
    setIntro(false);
    await typeInstead();
  }, [typeInstead]);
  const showIntro = useCallback(() => setIntro(true), []);
  const closeIntro = useCallback(() => {
    rememberIntro();
    setIntro(false);
  }, []);

  // Listening starts with the section when the learner thinks out loud by default,
  // once they've seen what it is; the first time, the explainer comes first…
  useEffect(() => {
    alive.current = true;
    if (prefersSpeaking()) {
      if (typeof navigator === "undefined" || !navigator.mediaDevices) setNote(NO_MIC_NOTE);
      else if (!introSeen()) setIntro(true);
      else void start();
    }
    // …and a section left any other way is still filed.
    return () => {
      alive.current = false;
      const s = session.current;
      if (!s) return;
      session.current = null;
      release(s);
      s.ws?.close(1000);
      void file(s.started.id, s.samples / SAMPLE_RATE, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { status, interim, note, seconds, start, stop, typeInstead, intro, startFromIntro, typeFromIntro, showIntro, closeIntro };
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * The first-time explainer, inline above the controls: why speak, what
 * happens, what's kept, and how to stop. Starting here is what asks the
 * browser for the microphone, so the prompt arrives with its reason.
 */
export function ThinkingOutLoudIntro({ listening, onStart, onType, onClose }: { listening: boolean; onStart: () => void; onType: () => void; onClose: () => void }) {
  return (
    <section aria-label="Thinking out loud, explained" className="mt-2 rounded-[var(--radius-card)] border border-rule-soft bg-paper-raised px-4 py-3 text-small leading-relaxed text-ink-soft">
      <p className="text-ui font-medium text-ink">Talk it through, out loud?</p>
      <p className="mt-1">
        How you got there tells me more than the answer does. Say your reasoning as it comes, wrong turns and all, and I can see where it&apos;s solid and where it wobbles.
      </p>
      <ul className="mt-2 space-y-1">
        <li>I listen only while this question is open. Your words land in the box above, and you can fix anything before it&apos;s filed.</li>
        <li>Pauses get a little mark, like …(4s)…, because thinking takes time and that&apos;s fine.</li>
        <li>Your audio is never stored. Only the words are kept.</li>
        <li>Tap Type instead whenever you like.</li>
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {listening ? (
          <Button size="sm" onClick={onClose}>
            Got it
          </Button>
        ) : (
          <>
            <Button size="sm" onClick={onStart}>
              <Mic className="size-3.5" aria-hidden /> Start listening
            </Button>
            <button type="button" onClick={onType} className="text-small text-ink-soft underline-offset-2 hover:text-ink hover:underline">
              I&apos;ll type
            </button>
          </>
        )}
      </div>
    </section>
  );
}

/** The control beside the thinking box: what listening is doing, and the one action that changes it. */
export function ListeningControl({ voice }: { voice: ListeningVoice }) {
  const { status, seconds, note, start, typeInstead, intro } = voice;
  const listening = status === "live" || status === "recording";
  const how = (
    <button type="button" onClick={voice.showIntro} className="text-ink-faint underline-offset-2 hover:text-ink hover:underline">
      How does this work?
    </button>
  );
  return (
    <div className="mt-1.5 space-y-1">
      {intro && <ThinkingOutLoudIntro listening={listening} onStart={() => void voice.startFromIntro()} onType={() => void voice.typeFromIntro()} onClose={voice.closeIntro} />}
      <div className="flex flex-wrap items-center gap-3 text-caption text-ink-faint">
        {status === "off" && !intro && (
          <>
            <button type="button" onClick={() => void start()} className="inline-flex items-center gap-1.5 text-ink-soft hover:text-ink">
              <Mic className="size-3.5" aria-hidden /> Speak
            </button>
            {how}
          </>
        )}
        {status === "starting" && (
          <span className="inline-flex items-center gap-1.5">
            <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden /> Getting ready to listen…
          </span>
        )}
        {listening && (
          <>
            <span className="inline-flex items-center gap-1.5 font-medium text-living" role="status">
              <Mic className="size-3.5" aria-hidden />
              <span className="size-2 rounded-full bg-living motion-safe:animate-pulse" aria-hidden />
              Listening… <span className="font-normal tabular-nums">{clock(seconds)}</span>
            </span>
            <button type="button" onClick={() => void typeInstead()} className="inline-flex items-center gap-1.5 text-ink-soft hover:text-ink">
              <MicOff className="size-3.5" aria-hidden /> Type instead
            </button>
            {!intro && how}
          </>
        )}
        {status === "transcribing" && (
          <span className="inline-flex items-center gap-1.5" role="status">
            <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden /> Writing up what you said…
          </span>
        )}
        <span className={cn(status === "off" && "hidden")}>Your audio is never kept.</span>
      </div>
      {note && (
        <p className="text-caption text-ink-soft" role="status">
          {note}
        </p>
      )}
    </div>
  );
}

export type ListeningVoice = Pick<
  ReturnType<typeof useThinkingOutLoud>,
  "status" | "seconds" | "note" | "intro" | "start" | "typeInstead" | "startFromIntro" | "typeFromIntro" | "showIntro" | "closeIntro"
>;
