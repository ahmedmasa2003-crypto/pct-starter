import { Link } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Badge, Card, EmptyState, ProgressBar, StatTile } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { useAuth } from '@/context/auth-context';
import { Spacing } from '@/constants/theme';
import {
  getCertifications,
  getMyCerts,
  getMyDashboard,
  removeMyCert,
  type DashboardSummary,
} from '@/mock/api';
import type { Certification, UserCert } from '@/mock/types';
import { statusWithPercent, trackerPercent } from '@/utils/tracker-progress';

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
        <StatTile label={t('dashboard.awaitingReview')} value={summary?.pendingReview ?? '—'} />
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
        <EmptyState message={t('dashboard.emptyTracker')} />
      ) : (
        myCerts.map((row) => {
          const certification = certifications.find((cert) => cert.id === row.certificationId);
          if (!certification) return null;
          const progressLabel = t('tracker.topicsProgress', { done: row.topicsDone, total: row.topicsTotal });
          return (
            <Card key={row.id} style={styles.trackerRow}>
              {/* The status badge is display-only: it changes when topics are
                  ticked (and after admin review), never by tapping it.
                  Tapping the row opens the study checklist instead. */}
              <Link
                href={{ pathname: '/(student)/catalogue/[id]', params: { id: row.certificationId, back: '/(student)' } }}
                asChild>
                <Pressable style={styles.trackerInfo} accessibilityRole="link">
                  <ThemedText type="smallBold">{certification.name}</ThemedText>
                  <Badge
                    label={statusWithPercent(t, row.status, row.topicsDone, row.topicsTotal)}
                    tone={row.status === 'completed' ? 'primary' : 'neutral'}
                  />
                  <ProgressBar
                    done={trackerPercent(row.status, row.topicsDone, row.topicsTotal)}
                    total={100}
                    label={progressLabel}
                  />
                  <ThemedText type="small" themeColor="textSecondary">
                    {progressLabel}
                  </ThemedText>
                </Pressable>
              </Link>
              <Pressable onPress={() => handleRemove(row.certificationId)} hitSlop={8}>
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
  trackerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.three },
  trackerInfo: { gap: Spacing.one, flex: 1 },
});
