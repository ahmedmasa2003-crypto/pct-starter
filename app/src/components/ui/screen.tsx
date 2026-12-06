import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { BackButton } from '@/components/ui/back-button';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';

interface ScreenProps {
  title?: string;
  children?: ReactNode;
  scroll?: boolean;
  // Detail pages pass where Back should go (see useBackTarget); tab pages leave it out.
  backTo?: string;
}

// A consistent full-screen wrapper used by every tab screen: safe area,
// centered max-width column, optional title, and optional scrolling.
export function Screen({ title, children, scroll = true, backTo }: ScreenProps) {
  const Container = scroll ? ScrollView : View;
  // The keyboard must never cover a field: iOS lifts the content by the
  // keyboard height, and the extra bottom space lets any field scroll above it.
  const containerProps = scroll
    ? {
        contentContainerStyle: styles.scrollContent,
        automaticallyAdjustKeyboardInsets: true,
        keyboardShouldPersistTaps: 'handled' as const,
      }
    : { style: styles.plainContent };

  return (
    <ThemedView style={styles.root}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <Container {...containerProps}>
          <View style={styles.inner}>
            {backTo ? <BackButton to={backTo} /> : null}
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
  scrollContent: { flexGrow: 1, alignItems: 'center', paddingBottom: Spacing.six },
  plainContent: { flex: 1, alignItems: 'center' },
  inner: { width: '100%', maxWidth: MaxContentWidth, padding: Spacing.four, gap: Spacing.four },
  title: { marginBottom: Spacing.one },
});
