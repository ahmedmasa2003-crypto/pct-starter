import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { StatTile } from '@/components/ui/primitives';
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
});
