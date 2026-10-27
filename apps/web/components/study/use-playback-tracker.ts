"use client";
/**
 * Playback Activity → Resource Coverage.
 *
 * While the video plays we grow one contiguous "open" range. A seek, a stall
 * or a pause closes it. Closed ranges (plus the live one, every ~10s) are sent
 * to the playback route; on pause they go out as a keepalive fetch (so the
 * engaged offer comes back), on tab-hide and unmount via sendBeacon, so
 * nothing is lost. Locally we fold the same ranges into a
 * coverage value so the ribbon fills in as you watch, with no round trip.
 */
import { useEffect, useRef, useState } from "react";
import { addCoverage } from "@/lib/learning/map";
import type { CoverageRanges } from "@/lib/learning/schemas";
import type { EngagedOfferItem } from "@/lib/learning/watching";
import type { PlayerState } from "./use-youtube-player";

type Range = [number, number];

const FLUSH_EVERY_MS = 10_000;
/** Shorter than this is a seek twitch, not watching. */
const MIN_RANGE = 1;

export function usePlaybackTracker(input: {
  attachmentId: string;
  initialCoverage: CoverageRanges;
  time: number;
  state: PlayerState;
  /** Player-reported duration; sent once if it disagrees with what we stored. */
  duration: number;
  storedDuration: number | null;
  /** The outcome's engaged offer, as the server sees it after each flush it answers. */
  onOffer?: (offer: EngagedOfferItem[]) => void;
}) {
  const { attachmentId, initialCoverage, time, state, duration, storedDuration } = input;
  const onOfferRef = useRef(input.onOffer);
  onOfferRef.current = input.onOffer;
  const url = `/api/attachments/${attachmentId}/playback`;

  const [coverage, setCoverage] = useState<CoverageRanges>(initialCoverage);
  const committed = useRef<CoverageRanges>(initialCoverage);
  const open = useRef<Range | null>(null);
  const pending = useRef<Range[]>([]);
  const lastSample = useRef<{ t: number; wall: number } | null>(null);
  const position = useRef(time);
  // Starting position counts as already known, so merely opening the page writes nothing.
  const sentPosition = useRef<number | null>(Math.round(time));
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  const emittedSecond = useRef(-1);

  /** Move the open range into pending + local coverage. */
  const close = () => {
    const r = open.current;
    open.current = null;
    if (r && r[1] - r[0] >= MIN_RANGE) {
      pending.current.push(r);
      committed.current = addCoverage(committed.current, r);
    }
    emittedSecond.current = -1;
  };

  /** Commit what's been watched so far without ending the range. */
  const checkpoint = () => {
    const r = open.current;
    if (r && r[1] - r[0] >= MIN_RANGE) {
      pending.current.push([r[0], r[1]]);
      committed.current = addCoverage(committed.current, [r[0], r[1]]);
      r[0] = r[1];
    }
  };

  /** "keepalive" survives a navigation like a beacon, but still hears the reply. */
  const send = (via: "fetch" | "keepalive" | "beacon") => {
    const ranges = pending.current.splice(0);
    const pos = Math.round(position.current);
    if (!ranges.length && sentPosition.current === pos) return;
    const payload = JSON.stringify({ ranges, position: pos });
    sentPosition.current = pos;

    if (via === "beacon" && typeof navigator.sendBeacon === "function") {
      const ok = navigator.sendBeacon(url, new Blob([payload], { type: "application/json" }));
      if (ok) return;
    }
    // Serialized, so concurrent flushes can't race the read-modify-write of coverage.
    chain.current = chain.current.then(async () => {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: payload,
          keepalive: via !== "fetch",
        });
        // Client errors won't improve on retry; server/network ones might.
        if (!res.ok && res.status >= 500) throw new Error(String(res.status));
        if (res.ok) {
          const reply = (await res.json().catch(() => null)) as { offer?: EngagedOfferItem[] } | null;
          if (reply?.offer) onOfferRef.current?.(reply.offer);
        }
      } catch {
        pending.current.unshift(...ranges);
        sentPosition.current = null;
      }
    });
  };
  const sendRef = useRef(send);
  sendRef.current = send;
  const closeRef = useRef(close);
  closeRef.current = close;
  const checkpointRef = useRef(checkpoint);
  checkpointRef.current = checkpoint;

  // Fold each tick into the open range.
  useEffect(() => {
    position.current = time;
    const now = performance.now();

    if (state !== "playing") {
      if (open.current) {
        close();
        setCoverage(committed.current);
        if (state === "paused" || state === "ended") send("keepalive");
      }
      lastSample.current = null;
      return;
    }

    const prev = lastSample.current;
    lastSample.current = { t: time, wall: now };
    const r = open.current;
    if (!r || !prev) {
      if (r) close();
      open.current = [time, time];
    } else {
      const media = time - prev.t;
      const wall = (now - prev.wall) / 1000;
      // Normal play advances ≤ 2× real time; allow slack for timer throttling.
      if (media >= -0.1 && media <= wall * 2.5 + 1) {
        r[1] = Math.max(r[1], time);
      } else {
        close();
        open.current = [time, time];
      }
    }

    // Re-render the ribbon about once per second of watching.
    const sec = Math.floor(time);
    if (sec !== emittedSecond.current && open.current) {
      emittedSecond.current = sec;
      setCoverage(addCoverage(committed.current, open.current));
    }
  }, [time, state]);

  // Periodic flush while the page is alive.
  useEffect(() => {
    const id = window.setInterval(() => {
      checkpointRef.current();
      sendRef.current("fetch");
    }, FLUSH_EVERY_MS);
    return () => window.clearInterval(id);
  }, []);

  // Don't lose the tail when the learner leaves or hides the tab.
  useEffect(() => {
    const flushNow = () => {
      checkpointRef.current();
      sendRef.current("beacon");
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flushNow();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flushNow);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flushNow);
      closeRef.current();
      sendRef.current("beacon");
    };
  }, []);

  // Teach the server the real duration when ours was a guess.
  const reportedDuration = useRef(false);
  useEffect(() => {
    if (reportedDuration.current || duration <= 0) return;
    if (storedDuration && Math.abs(storedDuration - duration) <= 2) return;
    reportedDuration.current = true;
    void fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ duration: Math.round(duration) }),
    }).catch(() => {
      reportedDuration.current = false;
    });
  }, [duration, storedDuration, url]);

  return { coverage };
}
