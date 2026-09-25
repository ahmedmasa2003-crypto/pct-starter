import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Badge, Card, EmptyState, StatTile } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { useAuth } from '@/context/auth-context';
import { Spacing } from '@/constants/theme';
import {
  getCertifications,
  getMyCerts,
  getMyDashboard,
  removeMyCert,
  updateMyCertStatus,
  type DashboardSummary,
} from '@/mock/api';
import type { Certification, TrackerStatus, UserCert } from '@/mock/types';

const NEXT_STATUS: Record<TrackerStatus, TrackerStatus> = {
  planned: 'in_progress',
  in_progress: 'completed',
  completed: 'planned',
};

export default function StudentDashboardScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [myCerts, setMyCerts] = useState<UserCert[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);

  const refresh = useCallback(() => {
    if (!user) return;
    getMyDashboard(user.id).then(setSummary);
    getMyCerts(user.id).then(setMyCerts);
  }, [user]);

  useEffect(() => {
    refresh();
    getCertifications().then(setCertifications);
  }, [refresh]);

  async function handleCycleStatus(certificationId: number, current: TrackerStatus) {
    if (!user) return;
    await updateMyCertStatus(user.id, certificationId, NEXT_STATUS[current]);
    refresh();
  }

  async function handleRemove(certificationId: number) {
    if (!user) return;
    await removeMyCert(user.id, certificationId);
    refresh();
  }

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

      <ThemedText type="smallBold">{t('dashboard.tracked')}</ThemedText>
      {myCerts.length === 0 ? (
        <EmptyState message={t('catalogue.addToTracker')} />
      ) : (
        myCerts.map((row) => {
          const certification = certifications.find((cert) => cert.id === row.certificationId);
          if (!certification) return null;
          return (
            <Card key={row.id} style={styles.trackerRow}>
              <View style={styles.trackerInfo}>
                <ThemedText type="smallBold">{certification.name}</ThemedText>
                <Pressable onPress={() => handleCycleStatus(row.certificationId, row.status)}>
                  <Badge label={t(`status.${row.status}`)} tone="primary" />
                </Pressable>
              </View>
              <Pressable onPress={() => handleRemove(row.certificationId)}>
                <ThemedText type="small" themeColor="textSecondary">
                  {t('common.delete')}
                </ThemedText>
              </Pressable>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
  trackerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  trackerInfo: { gap: Spacing.one, flex: 1 },
});
