import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Card, StatTile } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { getClientDashboard, type ClientDashboard } from '@/mock/api';

export default function ClientDashboardScreen() {
  const { t, i18n } = useTranslation();
  const [dashboard, setDashboard] = useState<ClientDashboard | null>(null);

  useEffect(() => {
    getClientDashboard().then(setDashboard);
  }, []);

  const domainName = dashboard?.topDomain
    ? i18n.language === 'ar'
      ? dashboard.topDomain.nameAr
      : dashboard.topDomain.nameEn
    : '—';

  return (
    <Screen title={t('client.dashboardTitle')}>
      <View style={styles.statsRow}>
        <StatTile label={t('client.enrolledUsers')} value={dashboard?.enrolledUsers ?? '—'} />
        <StatTile label={t('client.completedThisMonth')} value={dashboard?.completedThisMonth ?? '—'} />
        <StatTile label={t('client.topDomain')} value={domainName} />
        <StatTile label={t('client.completionRate')} value={dashboard ? `${dashboard.completionRate}%` : '—'} />
      </View>

      <Card>
        <ThemedText type="smallBold">{t('client.completedThisMonth')}</ThemedText>
        <View style={styles.chartRow}>
          {dashboard?.completionsOverTime.map((point) => (
            <View key={point.month} style={styles.chartColumn}>
              <View style={[styles.chartBar, { height: 12 + point.count * 6 }]} />
              <ThemedText type="small" themeColor="textSecondary">
                {point.month}
              </ThemedText>
            </View>
          ))}
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.two, height: 120 },
  chartColumn: { alignItems: 'center', gap: Spacing.one },
  chartBar: { width: 24, backgroundColor: '#15803D', borderRadius: Spacing.half },
});
