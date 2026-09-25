import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';

interface ScreenProps {
  title?: string;
  children?: ReactNode;
  scroll?: boolean;
}

// A consistent full-screen wrapper used by every tab screen: safe area,
// centered max-width column, optional title, and optional scrolling.
export function Screen({ title, children, scroll = true }: ScreenProps) {
  const Container = scroll ? ScrollView : View;
  const containerProps = scroll ? { contentContainerStyle: styles.scrollContent } : { style: styles.plainContent };

  return (
    <ThemedView style={styles.root}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <Container {...containerProps}>
          <View style={styles.inner}>
            {title ? (
              <ThemedText type="subtitle" style={styles.title}>
                {title}
              </ThemedText>
            ) : null}
            {children}
          </View>
        </Container>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContent: { flexGrow: 1, alignItems: 'center' },
  plainContent: { flex: 1, alignItems: 'center' },
  inner: { width: '100%', maxWidth: MaxContentWidth, padding: Spacing.four, gap: Spacing.four },
  title: { marginBottom: Spacing.one },
});
