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

// A thin horizontal bar, filled from the start edge (flips for Arabic RTL
// automatically because it is a plain flex row).
export function ProgressBar({ done, total, label }: { done: number; total: number; label: string }) {
  const theme = useTheme();
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: total, now: done }}
      style={[styles.progressTrack, { backgroundColor: theme.backgroundSelected }]}>
      <View style={[styles.progressFill, { width: `${percent}%`, backgroundColor: theme.primary }]} />
    </View>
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
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  emptyState: {
    padding: Spacing.five,
    alignItems: 'center',
  },
});
