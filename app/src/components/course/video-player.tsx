import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import type { VideoPlayerProps } from './youtube';

// Phone / tablet: the official YouTube embed inside a WebView. The embed
// cannot report watch progress to the app, so it is not gated on a phone.
export function VideoPlayer({ videoId, title }: VideoPlayerProps) {
  return (
    <View style={styles.frame} accessibilityLabel={title}>
      <WebView
        source={{ uri: `https://www.youtube.com/embed/${videoId}?playsinline=1&rel=0` }}
        allowsFullscreenVideo
        allowsInlineMediaPlayback
        style={styles.fill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 16 / 9, borderRadius: 12, overflow: 'hidden', backgroundColor: '#000' },
  fill: { flex: 1 },
});
