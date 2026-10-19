"use client";
/**
 * YouTube IFrame Player API as a hook.
 *
 * - The API script is loaded once per page, however many players mount.
 * - The player is created inside a host element we own, so React never fights
 *   YouTube over the node it replaces.
 * - `time` is polled (YouTube emits no time events) and only re-renders when
 *   the playhead actually moved.
 */
import { useCallback, useEffect, useRef, useState } from "react";

// --- Minimal typings for the bits of the IFrame API we use -----------------

type YTPlayer = {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
  getPlayerState(): number;
  getPlaybackRate(): number;
  destroy(): void;
};
type YTNamespace = {
  Player: new (
    el: HTMLElement,
    opts: {
      videoId: string;
      width?: string | number;
      height?: string | number;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayer }) => void;
        onStateChange?: (e: { data: number; target: YTPlayer }) => void;
        onError?: (e: { data: number }) => void;
      };
    },
  ) => YTPlayer;
};
declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const API_SRC = "https://www.youtube.com/iframe_api";
let apiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    const timeout = window.setTimeout(() => {
      apiPromise = null;
      reject(new Error("YouTube's player took too long to load."));
    }, 15000);
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      window.clearTimeout(timeout);
      if (window.YT) resolve(window.YT);
    };
    if (!document.querySelector(`script[src="${API_SRC}"]`)) {
      const script = document.createElement("script");
      script.src = API_SRC;
      script.async = true;
      script.onerror = () => {
        window.clearTimeout(timeout);
        script.remove();
        apiPromise = null;
        reject(new Error("YouTube's player couldn't be reached."));
      };
      document.head.appendChild(script);
    }
  });
  return apiPromise;
}

// --- Public hook -------------------------------------------------------------

export type PlayerState = "unstarted" | "playing" | "paused" | "buffering" | "ended" | "cued";
export type PlayerStatus = "loading" | "ready" | "error";

const STATE_BY_CODE: Record<number, PlayerState> = {
  [-1]: "unstarted",
  0: "ended",
  1: "playing",
  2: "paused",
  3: "buffering",
  5: "cued",
};

/** What went wrong, in words a learner can act on. */
export type PlayerError = { kind: "unreachable" | "unavailable" | "embedding-disabled"; message: string };

function describeError(code: number): PlayerError {
  if (code === 101 || code === 150) {
    return { kind: "embedding-disabled", message: "The creator doesn't allow this video to play outside YouTube." };
  }
  if (code === 100 || code === 2) {
    return { kind: "unavailable", message: "This video is private or has been taken down." };
  }
  return { kind: "unavailable", message: "YouTube couldn't play this video here." };
}

export type UseYouTubePlayer = {
  /** Attach to the element that should hold the player. */
  containerRef: React.RefObject<HTMLDivElement | null>;
  status: PlayerStatus;
  error: PlayerError | null;
  state: PlayerState;
  /** Playhead in seconds (~4Hz while anything changes). */
  time: number;
  /** Duration in seconds once YouTube reports it; 0 before. */
  duration: number;
  play(): void;
  pause(): void;
  toggle(): void;
  /** Seek, clamped to the video. Optionally start playing from there. */
  seek(seconds: number, opts?: { play?: boolean }): void;
  /** Reload the player after a load failure. */
  retry(): void;
};

export function useYouTubePlayer(input: { videoId: string; startAt?: number; autoplay?: boolean }): UseYouTubePlayer {
  const { videoId, startAt = 0, autoplay = false } = input;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const [status, setStatus] = useState<PlayerStatus>("loading");
  const [error, setError] = useState<PlayerError | null>(null);
  const [state, setState] = useState<PlayerState>("unstarted");
  const [time, setTime] = useState(startAt);
  const [duration, setDuration] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const durationRef = useRef(0);
  const stateRef = useRef<PlayerState>("unstarted");
  // Latest-value refs so the player's one-time callbacks never go stale.
  const startRef = useRef({ startAt, autoplay });
  startRef.current = { startAt, autoplay };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;
    let player: YTPlayer | null = null;
    setStatus("loading");
    setError(null);

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        const host = document.createElement("div");
        container.replaceChildren(host);
        const { startAt: start, autoplay: auto } = startRef.current;
        player = new YT.Player(host, {
          videoId,
          width: "100%",
          height: "100%",
          playerVars: {
            start: Math.max(0, Math.floor(start)),
            autoplay: auto ? 1 : 0,
            rel: 0,
            playsinline: 1,
            modestbranding: 1,
            iv_load_policy: 3,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (e) => {
              if (cancelled) return;
              playerRef.current = e.target;
              const d = e.target.getDuration();
              if (d > 0) {
                durationRef.current = d;
                setDuration(d);
              }
              setTime(e.target.getCurrentTime() || start);
              setStatus("ready");
              if (auto) e.target.playVideo();
            },
            onStateChange: (e) => {
              if (cancelled) return;
              const next = STATE_BY_CODE[e.data];
              if (!next) return;
              // Read the clock in the same batch as the state so listeners see a consistent pair.
              stateRef.current = next;
              setTime(e.target.getCurrentTime());
              setState(next);
              const d = e.target.getDuration();
              if (d > 0 && d !== durationRef.current) {
                durationRef.current = d;
                setDuration(d);
              }
            },
            onError: (e) => {
              if (cancelled) return;
              setError(describeError(e.data));
              setStatus("error");
            },
          },
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError({
          kind: "unreachable",
          message: err instanceof Error ? err.message : "YouTube's player couldn't be reached.",
        });
        setStatus("error");
      });

    return () => {
      cancelled = true;
      playerRef.current = null;
      try {
        player?.destroy();
      } catch {
        /* the iframe may already be gone */
      }
      container.replaceChildren();
    };
  }, [videoId, attempt]);

  // YouTube has no time event: poll, and only re-render when the playhead moved.
  useEffect(() => {
    if (status !== "ready") return;
    const id = window.setInterval(() => {
      const p = playerRef.current;
      // Before first play YouTube reports 0 even when it will start later; keep our resume point.
      if (!p || stateRef.current === "unstarted" || stateRef.current === "cued") return;
      const t = p.getCurrentTime();
      setTime((prev) => (Math.abs(prev - t) < 0.05 ? prev : t));
    }, 250);
    return () => window.clearInterval(id);
  }, [status]);

  const seek = useCallback((seconds: number, opts?: { play?: boolean }) => {
    const p = playerRef.current;
    if (!p) return;
    const max = durationRef.current || Infinity;
    const t = Math.min(Math.max(0, seconds), Math.max(0, max - 0.25));
    p.seekTo(t, true);
    setTime(t);
    if (opts?.play) p.playVideo();
  }, []);

  const play = useCallback(() => playerRef.current?.playVideo(), []);
  const pause = useCallback(() => playerRef.current?.pauseVideo(), []);
  const toggle = useCallback(() => {
    const p = playerRef.current;
    if (!p) return;
    if (p.getPlayerState() === 1) p.pauseVideo();
    else p.playVideo();
  }, []);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { containerRef, status, error, state, time, duration, play, pause, toggle, seek, retry };
}
