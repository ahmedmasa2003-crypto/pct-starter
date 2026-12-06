import { createElement, useEffect, useId } from 'react';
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

export function VideoPlayer({ videoId, title, onProgress }: VideoPlayerProps) {
  const holderId = `yt-${useId().replace(/[^\w-]/g, '')}`;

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
      });
      timer = setInterval(() => {
        if (typeof player?.getPlayerState !== 'function' || player.getPlayerState() !== 1) return;
        const duration = player.getDuration();
        if (!duration) return;
        playedSeconds.add(Math.floor(player.getCurrentTime()));
        onProgress?.(Math.min(100, Math.round((playedSeconds.size / Math.floor(duration)) * 100)));
      }, 1000);
    });

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      player?.destroy?.();
    };
    // onProgress is deliberately not a dependency: the player must not restart on re-render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
