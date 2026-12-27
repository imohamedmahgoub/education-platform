"use client";

import { useEffect, useRef } from "react";

type YouTubePlayerStateEvent = {
  data: number;
  target: YouTubePlayer;
};

type YouTubePlayer = {
  destroy: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getPlayerState: () => number;
};

type YouTubePlayerConstructor = new (
  element: HTMLElement,
  options: {
    videoId: string;
    host?: string;
    playerVars?: Record<string, string | number>;
    events?: {
      onReady?: (event: { target: YouTubePlayer }) => void;
      onStateChange?: (event: YouTubePlayerStateEvent) => void;
    };
  },
) => YouTubePlayer;

declare global {
  interface Window {
    YT?: {
      Player: YouTubePlayerConstructor;
      PlayerState: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

type Props = {
  videoId: string;
  title: string;
  resumePosition: number;
  completed: boolean;
  onProgress: (seconds: number) => void;
  onComplete: (seconds: number) => void;
};

export default function YouTubeProgressPlayer({
  videoId,
  title,
  resumePosition,
  completed,
  onProgress,
  onComplete,
}: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const callbacksRef = useRef({ onProgress, onComplete });
  const initialPlaybackRef = useRef({ resumePosition, completed });

  useEffect(() => {
    callbacksRef.current = { onProgress, onComplete };
  }, [onProgress, onComplete]);

  useEffect(() => {
    let player: YouTubePlayer | null = null;
    let progressInterval: ReturnType<typeof setInterval> | null = null;
    let cancelled = false;

    const clearProgressInterval = () => {
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
    };

    const reportProgress = () => {
      if (!player) return;
      const currentTime = player.getCurrentTime();
      if (Number.isFinite(currentTime) && currentTime >= 0) {
        callbacksRef.current.onProgress(currentTime);
      }
    };

    const container = mountRef.current;
    if (!container) return;

    // YouTube swaps the element it receives with an iframe, so hand it a node
    // that React does not manage. Otherwise unmounting throws removeChild errors.
    const target = document.createElement("div");
    target.className = "h-full w-full";
    container.appendChild(target);

    const initializePlayer = () => {
      if (cancelled || !window.YT?.Player || player) return;

      player = new window.YT.Player(target, {
        videoId,
        host: "https://www.youtube-nocookie.com",
        playerVars: {
          enablejsapi: 1,
          origin: window.location.origin,
          rel: 0,
        },
        events: {
          onReady: (event) => {
            const initialPlayback = initialPlaybackRef.current;
            if (initialPlayback.resumePosition > 0 && !initialPlayback.completed) {
              event.target.seekTo(initialPlayback.resumePosition, true);
            }
          },
          onStateChange: (event) => {
            const states = window.YT?.PlayerState;
            if (!states) return;

            if (event.data === states.PLAYING) {
              clearProgressInterval();
              progressInterval = setInterval(reportProgress, 10000);
            } else if (event.data === states.PAUSED) {
              clearProgressInterval();
              reportProgress();
            } else if (event.data === states.ENDED) {
              clearProgressInterval();
              const duration = event.target.getDuration();
              callbacksRef.current.onComplete(
                Number.isFinite(duration) && duration > 0
                  ? duration
                  : event.target.getCurrentTime(),
              );
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initializePlayer();
    } else {
      const previousReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previousReady?.();
        initializePlayer();
      };

      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src="https://www.youtube.com/iframe_api"]',
      );

      if (!existingScript) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.head.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      clearProgressInterval();
      player?.destroy();
      container.replaceChildren();
    };
  }, [videoId]);

  return (
    <div
      ref={mountRef}
      className="h-full w-full"
      role="region"
      aria-label={title}
    />
  );
}
