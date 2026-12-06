import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import type { VideoPlayerProps } from './youtube';

// Phone / tablet: the official YouTube embed inside a WebView. The embed
// cannot report watch progress to the app, so it is not gated on a phone.
export function VideoPlayer({ videoId, title }: VideoPlayerProps) {
  return (
    <View style={styles.frame} accessibilityLabel={title}>
      <WebView
        // YouTube refuses (error 153) an embed that has no referrer, which a
        // WebView opening the embed URL directly does not send. Putting the
        // embed in a small page with an https base URL gives it one.
        source={{
          html: `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;background:#000}iframe{border:0;width:100%;height:100%}</style></head><body><iframe src="https://www.youtube.com/embed/${videoId}?playsinline=1&rel=0&origin=https://www.youtube.com" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></body></html>`,
          baseUrl: 'https://www.youtube.com',
        }}
        originWhitelist={['*']}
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
