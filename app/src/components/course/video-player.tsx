import { Image } from 'expo-image';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import type { VideoPlayerProps } from './youtube';

// Phone / tablet: YouTube blocks its embedded player inside a WebView (error
// 153), so the video opens in the phone's in-app browser, where it plays
// normally. The picture below is the video's own public thumbnail.
// This player cannot know how much was watched, so the lesson's
// "I finished this video" button appears once the viewer is back from the video.
export function VideoPlayer({ videoId, title, onOpened }: VideoPlayerProps) {
  const { t } = useTranslation();
  return (
    <Pressable
      onPress={async () => {
        await WebBrowser.openBrowserAsync(`https://www.youtube.com/watch?v=${videoId}`);
        // Back from the video: now the "I finished" button may appear.
        onOpened?.();
      }}
      accessibilityRole="button"
      accessibilityLabel={`${t('course.playVideo')}: ${title}`}
      style={styles.frame}>
      <Image source={{ uri: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` }} style={styles.fill} contentFit="cover" />
      <View style={styles.overlay}>
        <View style={styles.playButton}>
          <ThemedText type="subtitle" style={styles.playIcon}>
            ▶
          </ThemedText>
        </View>
        <ThemedText type="smallBold" style={styles.caption}>
          {t('course.playVideo')}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 16 / 9, borderRadius: 12, overflow: 'hidden', backgroundColor: '#000' },
  fill: { ...StyleSheet.absoluteFill },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: 'rgba(0,0,0,0.35)' },
  playButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FF0000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: { color: '#FFFFFF', lineHeight: 36 },
  caption: { color: '#FFFFFF' },
});
