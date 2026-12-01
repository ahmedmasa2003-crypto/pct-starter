import { Link, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ExternalLink } from '@/components/external-link';
import { ThemedText } from '@/components/themed-text';
import { Card, EmptyState } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { PendingReview } from '@/mock/types';

const MIN_REASON_LENGTH = 3;

interface ReviewListProps {
  load: () => Promise<PendingReview[]>;
  // Where "View full progress" goes for a student (admin and client differ).
  progressHref: (studentId: number) => Href;
  approve: (id: number) => Promise<void>;
  reject: (id: number, reason: string) => Promise<void>;
}

// The last step of the tracker flow: a student sent the credential ID from
// their certificate. The reviewer checks it on the provider's site, then
// approves (status becomes "completed") or rejects with a reason.
// Shared by the admin (every student) and the client (its own students);
// each passes the matching API functions.
export function ReviewListScreen({ load, progressHref, approve, reject }: ReviewListProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const [reviews, setReviews] = useState<PendingReview[]>([]);
  // Which row has its "reason for rejecting" box open, and what is typed in it.
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const refresh = useCallback(() => {
    load().then(setReviews);
  }, [load]);

  useEffect(refresh, [refresh]);

  async function handleApprove(id: number) {
    setBusyId(id);
    try {
      await approve(id);
      refresh();
    } finally {
      setBusyId(null);
    }
  }

  function startReject(id: number) {
    setRejectingId(id);
    setReason('');
    setReasonError(false);
  }

  async function confirmReject(id: number) {
    if (reason.trim().length < MIN_REASON_LENGTH) {
      setReasonError(true);
      return;
    }
    setBusyId(id);
    try {
      await reject(id, reason.trim());
      setRejectingId(null);
      refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Screen title={t('admin.reviewsTitle')}>
      <ThemedText themeColor="textSecondary">{t('admin.reviewsHint')}</ThemedText>

      {reviews.length === 0 ? <EmptyState message={t('admin.noPendingReviews')} /> : null}

      {reviews.map((review) => {
        const isBusy = busyId === review.id;
        return (
          <Card key={review.id}>
            <ThemedText type="smallBold">{review.certificationName}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {review.provider}
            </ThemedText>
            <ThemedText type="small">
              {review.studentName} · {review.studentEmail}
            </ThemedText>
            <ThemedText type="small">
              ✓ {t('admin.allTopicsDone', { done: review.topicsDone, total: review.topicsTotal })}
            </ThemedText>
            {review.avgQuizPercent !== null ? (
              <ThemedText type="small">{t('admin.avgQuiz', { percent: review.avgQuizPercent })}</ThemedText>
            ) : null}
            {review.credentialId ? (
              <ThemedText type="small">{t('tracker.submittedCredential', { id: review.credentialId })}</ThemedText>
            ) : null}
            <ThemedText type="small" themeColor="textSecondary">
              {t('admin.submittedOn', { date: new Date(review.submittedAt).toLocaleDateString(i18n.language) })}
            </ThemedText>
            <Link href={progressHref(review.userId)} asChild>
              <Pressable accessibilityRole="link">
                <ThemedText type="linkPrimary">
                  {t('admin.viewFullProgress')} {i18n.dir() === 'rtl' ? '‹' : '›'}
                </ThemedText>
              </Pressable>
            </Link>
            {review.credentialUrl ? (
              <ExternalLink href={review.credentialUrl as `https://${string}`}>
                <ThemedText type="linkPrimary">{t('admin.openVerifyLink')}</ThemedText>
              </ExternalLink>
            ) : null}

            {rejectingId === review.id ? (
              <View style={styles.rejectBox}>
                <TextInput
                  value={reason}
                  onChangeText={setReason}
                  placeholder={t('admin.rejectReasonPlaceholder')}
                  accessibilityLabel={t('admin.rejectReasonPlaceholder')}
                  placeholderTextColor={theme.textSecondary}
                  multiline
                  style={[styles.input, { color: theme.text, backgroundColor: theme.background }]}
                />
                {reasonError ? <ThemedText type="small">{t('admin.rejectReasonRequired')}</ThemedText> : null}
                <View style={styles.actions}>
                  <Pressable
                    disabled={isBusy}
                    onPress={() => confirmReject(review.id)}
                    style={[styles.button, { backgroundColor: theme.text }]}>
                    <ThemedText type="smallBold" style={{ color: theme.background }}>
                      {t('admin.confirmReject')}
                    </ThemedText>
                  </Pressable>
                  <Pressable onPress={() => setRejectingId(null)} style={styles.button}>
                    <ThemedText type="small" themeColor="textSecondary">
                      {t('common.cancel')}
                    </ThemedText>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View style={styles.actions}>
                <Pressable
                  disabled={isBusy}
                  onPress={() => handleApprove(review.id)}
                  style={[styles.button, { backgroundColor: theme.primary, opacity: isBusy ? 0.6 : 1 }]}>
                  <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
                    {t('admin.approve')}
                  </ThemedText>
                </Pressable>
                <Pressable
                  disabled={isBusy}
                  onPress={() => startReject(review.id)}
                  style={[styles.button, { backgroundColor: theme.backgroundSelected }]}>
                  <ThemedText type="smallBold">{t('admin.reject')}</ThemedText>
                </Pressable>
              </View>
            )}
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  button: {
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  rejectBox: { gap: Spacing.two },
  input: {
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
    minHeight: 72,
    textAlignVertical: 'top',
  },
});
