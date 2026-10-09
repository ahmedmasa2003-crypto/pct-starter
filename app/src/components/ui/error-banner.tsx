import { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { onApiError } from '@/api/client';
import { Spacing } from '@/constants/theme';

import { ThemedText } from '../themed-text';

const AUTO_DISMISS_MS = 4000;

// Mounted once near the root. Every apiRequest failure is reported through
// onApiError() (see api/client.ts), so no screen needs its own try/catch
// just to avoid a raw error overlay — this is what the user sees instead.
export function GlobalErrorBanner() {
  const [message, setMessage] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return onApiError((next) => {
      setMessage(next);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => setMessage(null), AUTO_DISMISS_MS);
    });
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  if (!message) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safeArea} pointerEvents="none">
      <ThemedText style={styles.banner}>{message}</ThemedText>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1000,
  },
  banner: {
    marginTop: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    backgroundColor: '#B91C1C',
    color: '#FFFFFF',
    overflow: 'hidden',
  },
});
