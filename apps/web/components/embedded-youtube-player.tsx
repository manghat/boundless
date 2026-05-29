"use client";

import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
} from "react";

export interface YouTubePlayerHandle {
  seekTo(seconds: number): void;
}

export interface EmbeddedYouTubePlayerProps {
  videoId: string;
  title: string;
}

function buildEmbedSrc(videoId: string): string {
  const params = new URLSearchParams({
    enablejsapi: "1",
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
  });
  return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
}

function postCommand(
  iframe: HTMLIFrameElement | null,
  func: string,
  args: unknown[],
): void {
  if (!iframe?.contentWindow) return;
  iframe.contentWindow.postMessage(
    JSON.stringify({ event: "command", func, args }),
    "*",
  );
}

export const EmbeddedYouTubePlayer = forwardRef<
  YouTubePlayerHandle,
  EmbeddedYouTubePlayerProps
>(function EmbeddedYouTubePlayer({ videoId, title }, ref) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const seekTo = useCallback((seconds: number) => {
    const target = Math.max(0, Math.floor(seconds));
    postCommand(iframeRef.current, "seekTo", [target, true]);
    postCommand(iframeRef.current, "playVideo", []);
  }, []);

  useImperativeHandle(ref, () => ({ seekTo }), [seekTo]);

  return (
    <div
      data-testid="embedded-youtube-player"
      className="desk-panel-muted overflow-hidden"
    >
      <div className="relative w-full" style={{ aspectRatio: "16 / 9" }}>
        <iframe
          ref={iframeRef}
          data-testid="embedded-youtube-iframe"
          className="absolute inset-0 size-full"
          src={buildEmbedSrc(videoId)}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
        />
      </div>
    </div>
  );
});

export function ResourcePlaybackUnavailable({
  reason,
}: {
  reason: string;
}) {
  return (
    <div
      data-testid="resource-playback-unavailable"
      className="desk-panel-muted p-4 text-sm"
    >
      <p className="font-medium">Playback isn&apos;t available for this resource yet</p>
      <p className="text-muted-foreground mt-1 leading-snug">{reason}</p>
    </div>
  );
}
