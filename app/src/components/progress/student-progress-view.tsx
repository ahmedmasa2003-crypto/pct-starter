import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Badge, Card, EmptyState, ProgressBar, StatTile } from '@/components/ui/primitives';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { StudentProgress } from '@/mock/types';
import { statusWithPercent, trackerPercent } from '@/utils/tracker-progress';

// Read-only view of one student's progress, shared by the admin
// (Users -> View progress) and the client (Students -> a student).
export function StudentProgressView({ progress }: { progress: StudentProgress }) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const isAr = i18n.language === 'ar';
  const { student, certs } = progress;

  const count = (status: string) => certs.filter((cert) => cert.status === status).length;

  return (
    <>
      <ThemedText themeColor="textSecondary">{student.email}</ThemedText>

      <View style={styles.statsRow}>
        <StatTile label={t('dashboard.tracked')} value={certs.length} />
        <StatTile label={t('dashboard.completed')} value={count('completed')} />
        <StatTile label={t('dashboard.inProgress')} value={count('in_progress')} />
        <StatTile label={t('dashboard.awaitingReview')} value={count('pending_review')} />
      </View>

      {certs.length === 0 ? <EmptyState message={t('progress.noCerts')} /> : null}

      {certs.map((cert) => {
        const doneCount = cert.topics.filter((topic) => topic.done).length;
        const total = cert.topics.length;
        const progressLabel = t('tracker.topicsProgress', { done: doneCount, total });
        return (
          <Card key={cert.id}>
            <ThemedText type="smallBold">{cert.certificationName}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {cert.provider}
            </ThemedText>
            <Badge
              label={statusWithPercent(t, cert.status, doneCount, total)}
              tone={cert.status === 'completed' ? 'primary' : 'neutral'}
            />
            <ProgressBar done={trackerPercent(cert.status, doneCount, total)} total={100} label={progressLabel} />

            {cert.status === 'completed' && cert.completedAt ? (
              <ThemedText type="small" style={{ color: theme.primary }}>
                {t('progress.completedOn', { date: new Date(cert.completedAt).toLocaleDateString(i18n.language) })}
              </ThemedText>
            ) : null}
            {cert.verificationCode ? (
              <ThemedText type="small" themeColor="textSecondary" selectable>
                🎓 {t('certificate.codeOnCertificate', { code: cert.verificationCode })}
              </ThemedText>
            ) : null}

            {total > 0 ? (
              <View style={styles.topics}>
                <ThemedText type="small" themeColor="textSecondary">
                  {t('progress.topicsTitle')} · {progressLabel}
                </ThemedText>
                {cert.topics.map((topic) => (
                  <View
                    key={topic.id}
                    style={styles.topicRow}
                    accessible
                    accessibilityLabel={`${isAr ? topic.titleAr : topic.titleEn}: ${
                      topic.done ? t('tracker.topicDone') : t('tracker.topicNotDone')
                    }`}>
                    <ThemedText type="small" style={{ color: topic.done ? theme.primary : theme.textSecondary }}>
                      {topic.done ? '✓' : '○'}
                    </ThemedText>
                    <ThemedText type="small" style={styles.topicTitle}>
                      {isAr ? topic.titleAr : topic.titleEn}
                      {topic.hasQuiz && topic.bestPercent !== null
                        ? ` · ${t('progress.bestQuiz', { percent: topic.bestPercent })}`
                        : ''}
                    </ThemedText>
                  </View>
                ))}
              </View>
            ) : null}
          </Card>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
  topics: { gap: Spacing.one, marginTop: Spacing.one },
  topicRow: { flexDirection: 'row', gap: Spacing.two, alignItems: 'flex-start' },
  topicTitle: { flex: 1 },
});
