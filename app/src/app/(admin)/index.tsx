import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { StatTile } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { getAdminStats } from '@/mock/api';

interface AdminStats {
  totalUsers: number;
  totalCertifications: number;
  totalTracked: number;
  publishedBlueprints: number;
  pendingReviews: number;
}

export default function AdminDashboardScreen() {
  const { t } = useTranslation();
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    getAdminStats().then(setStats);
  }, []);

  return (
    <Screen title={t('admin.dashboardTitle')}>
      <View style={styles.statsRow}>
        <StatTile label={t('admin.totalUsers')} value={stats?.totalUsers ?? '—'} />
        <StatTile label={t('admin.totalCertifications')} value={stats?.totalCertifications ?? '—'} />
        <StatTile label={t('admin.totalTracked')} value={stats?.totalTracked ?? '—'} />
        <StatTile label={t('admin.publishedBlueprints')} value={stats?.publishedBlueprints ?? '—'} />
        <StatTile label={t('admin.pendingReviews')} value={stats?.pendingReviews ?? '—'} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
});
