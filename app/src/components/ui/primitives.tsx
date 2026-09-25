import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function Card({ children, style }: { children: ReactNode; style?: object }) {
  return (
    <ThemedView type="backgroundElement" style={[styles.card, style]}>
      {children}
    </ThemedView>
  );
}

type BadgeTone = 'primary' | 'neutral';

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: BadgeTone }) {
  const theme = useTheme();
  return (
    <ThemedView
      type={tone === 'primary' ? 'primarySurface' : 'backgroundSelected'}
      style={styles.badge}>
      <ThemedText type="small" style={tone === 'primary' ? { color: theme.primary } : undefined}>
        {label}
      </ThemedText>
    </ThemedView>
  );
}

export function StatTile({ label, value }: { label: string; value: string | number }) {
  return (
    <Card style={styles.statTile}>
      <ThemedText type="title" style={styles.statValue}>
        {value}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </Card>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <View style={styles.emptyState}>
      <ThemedText themeColor="textSecondary">{message}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Spacing.five,
  },
  statTile: {
    flex: 1,
    minWidth: 120,
    alignItems: 'flex-start',
  },
  statValue: {
    fontSize: 28,
    lineHeight: 32,
  },
  emptyState: {
    padding: Spacing.five,
    alignItems: 'center',
  },
});
