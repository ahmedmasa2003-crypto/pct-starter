import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Card, EmptyState, StatTile } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { useAuth } from '@/context/auth-context';
import { Spacing } from '@/constants/theme';
import { getMyDashboard, type DashboardSummary } from '@/mock/api';

export default function StudentDashboardScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    if (!user) return;
    getMyDashboard(user.id).then(setSummary);
  }, [user]);

  return (
    <Screen title={t('dashboard.greeting', { name: user?.fullName ?? '' })}>
      <View style={styles.statsRow}>
        <StatTile label={t('dashboard.tracked')} value={summary?.totalTracked ?? '—'} />
        <StatTile label={t('dashboard.completed')} value={summary?.completed ?? '—'} />
        <StatTile label={t('dashboard.inProgress')} value={summary?.inProgress ?? '—'} />
      </View>

      <Card>
        <ThemedText type="smallBold">{t('dashboard.recommended')}</ThemedText>
        {summary?.recommended ? (
          <ThemedText>{summary.recommended.name}</ThemedText>
        ) : (
          <EmptyState message={t('dashboard.noRecommendation')} />
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
});
