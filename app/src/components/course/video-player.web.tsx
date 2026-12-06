import { createElement, useEffect, useId, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import type { VideoPlayerProps } from './youtube';

// Web: the official YouTube IFrame Player. Besides playing the video it lets
// us count the seconds that were REALLY played (skipping ahead does not
// count), so the "I finished this video" button needs about 90% watched.
declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<any> | null = null;
function loadYouTubeApi(): Promise<any> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise((resolve) => {
      window.onYouTubeIframeAPIReady = () => resolve(window.YT);
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(script);
    });
  }
  return apiPromise;
}

export function VideoPlayer({ videoId, title, onProgress, onEnded }: VideoPlayerProps) {
  const holderId = `yt-${useId().replace(/[^\w-]/g, '')}`;
  // Refs: the player is created once, but must always call the latest handlers.
  const onProgressRef = useRef(onProgress);
  const onEndedRef = useRef(onEnded);
  useEffect(() => {
    onProgressRef.current = onProgress;
    onEndedRef.current = onEnded;
  });

  useEffect(() => {
    let player: any = null;
    let timer: ReturnType<typeof setInterval> | null = null;
    let cancelled = false;
    const playedSeconds = new Set<number>();

    loadYouTubeApi().then((YT) => {
      if (cancelled) return;
      player = new YT.Player(holderId, {
        videoId,
        width: '100%',
        height: '100%',
        playerVars: { rel: 0, playsinline: 1 },
        events: {
          // 0 = ended. Let the last progress tick land first.
          onStateChange: (event: { data: number }) => {
            if (event.data === 0) setTimeout(() => onEndedRef.current?.(), 1200);
          },
        },
      });
      timer = setInterval(() => {
        if (typeof player?.getPlayerState !== 'function' || player.getPlayerState() !== 1) return;
        const duration = player.getDuration();
        if (!duration) return;
        playedSeconds.add(Math.floor(player.getCurrentTime()));
        onProgressRef.current?.(Math.min(100, Math.round((playedSeconds.size / Math.floor(duration)) * 100)));
      }, 1000);
    });

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      player?.destroy?.();
    };
  }, [videoId, holderId]);

  return (
    <View style={styles.frame} accessibilityLabel={title}>
      {createElement('div', { id: holderId, style: { width: '100%', height: '100%' } })}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 16 / 9, borderRadius: 12, overflow: 'hidden', backgroundColor: '#000' },
});
