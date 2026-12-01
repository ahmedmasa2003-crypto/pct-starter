import { Link, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ExternalLink } from '@/components/external-link';
import { ThemedText } from '@/components/themed-text';
import { useBackTarget } from '@/components/ui/back-button';
import { Badge, Card, ProgressBar } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import {
  addMyCert,
  getCertificationById,
  getMyCertDetail,
  getMyCerts,
  setTopicDone,
  submitProof,
  type TrackerDetail,
} from '@/mock/api';
import type { Certification, CertTopic } from '@/mock/types';
import { statusWithPercent, trackerPercent } from '@/utils/tracker-progress';

// Simple client-side checks so the student gets a translated message before
// anything is sent. The server checks the same rules again (zod).
const MIN_CREDENTIAL_LENGTH = 3;
const HTTPS_URL = /^https:\/\/\S+$/;

export default function CertificationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // Back returns to whoever opened this page (roadmap, dashboard), else the catalogue.
  const backTo = useBackTarget('/(student)/catalogue');
  const certificationId = Number(id);
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { user } = useAuth();
  const isAr = i18n.language === 'ar';

  const [certification, setCertification] = useState<Certification | null>(null);
  // null = not in the tracker yet (shows the "Add to tracker" button).
  const [detail, setDetail] = useState<TrackerDetail | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [credentialId, setCredentialId] = useState('');
  const [credentialUrl, setCredentialUrl] = useState('');
  const [proofError, setProofError] = useState<string | null>(null);

  useEffect(() => {
    getCertificationById(certificationId).then((cert) => setCertification(cert ?? null));
  }, [certificationId]);

  useEffect(() => {
    if (!user) return;
    // Only ask for the checklist when the cert is tracked — the server
    // answers 404 otherwise, which would show an error banner.
    getMyCerts(user.id).then((rows) => {
      if (rows.some((row) => row.certificationId === certificationId)) {
        getMyCertDetail(certificationId).then(setDetail);
      }
    });
  }, [user, certificationId]);

  if (!certification) {
    return <Screen backTo={backTo} />;
  }

  const description = isAr ? certification.descriptionAr : certification.descriptionEn;

  async function handleAdd() {
    if (!user) return;
    setIsBusy(true);
    try {
      await addMyCert(user.id, certificationId);
      setDetail(await getMyCertDetail(certificationId));
    } finally {
      setIsBusy(false);
    }
  }

  async function handleToggle(topic: CertTopic) {
    setIsBusy(true);
    try {
      // The server answers with the new status (planned / in progress).
      setDetail(await setTopicDone(certificationId, topic.id, !topic.done));
    } finally {
      setIsBusy(false);
    }
  }

  async function handleSubmitProof() {
    const trimmedId = credentialId.trim();
    const trimmedUrl = credentialUrl.trim();
    if (trimmedId.length < MIN_CREDENTIAL_LENGTH) {
      setProofError(t('tracker.credentialIdInvalid'));
      return;
    }
    if (trimmedUrl && !HTTPS_URL.test(trimmedUrl)) {
      setProofError(t('tracker.credentialUrlInvalid'));
      return;
    }
    setProofError(null);
    setIsBusy(true);
    try {
      setDetail(await submitProof(certificationId, trimmedId, trimmedUrl || null));
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <Screen title={certification.name} backTo={backTo}>
      <Badge label={t(`difficulty.${certification.difficulty}`)} tone="primary" />
      <ThemedText themeColor="textSecondary">{certification.provider}</ThemedText>
      <ThemedText>{description}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {t('catalogue.studyWeeks', { count: certification.studyWeeks })}
      </ThemedText>

      <Card>
        <ExternalLink href={certification.examUrl as `https://${string}`}>
          <ThemedText type="linkPrimary">{t('catalogue.goToExam')}</ThemedText>
        </ExternalLink>
        <ThemedText type="small" themeColor="textSecondary">
          {t('catalogue.feeNote')}
        </ThemedText>
      </Card>

      {detail ? (
        <TrackerSection
          detail={detail}
          isAr={isAr}
          isBusy={isBusy}
          onToggle={handleToggle}
          credentialId={credentialId}
          credentialUrl={credentialUrl}
          onChangeCredentialId={setCredentialId}
          onChangeCredentialUrl={setCredentialUrl}
          proofError={proofError}
          onSubmitProof={handleSubmitProof}
        />
      ) : (
        <Pressable
          disabled={isBusy}
          onPress={handleAdd}
          style={[styles.primaryButton, { backgroundColor: theme.primary, opacity: isBusy ? 0.6 : 1 }]}>
          <ThemedText style={{ color: theme.onPrimary }} type="smallBold">
            {t('catalogue.addToTracker')}
          </ThemedText>
        </Pressable>
      )}
    </Screen>
  );
}

interface TrackerSectionProps {
  detail: TrackerDetail;
  isAr: boolean;
  isBusy: boolean;
  onToggle: (topic: CertTopic) => void;
  credentialId: string;
  credentialUrl: string;
  onChangeCredentialId: (value: string) => void;
  onChangeCredentialUrl: (value: string) => void;
  proofError: string | null;
  onSubmitProof: () => void;
}

function TrackerSection(props: TrackerSectionProps) {
  const { detail, isAr, isBusy, onToggle } = props;
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { cert, topics } = detail;

  const doneCount = topics.filter((topic) => topic.done).length;
  // Once proof is sent the checklist cannot change (the server enforces this too).
  const isLocked = cert.status === 'pending_review' || cert.status === 'completed';
  // Proof can be sent at any time (a student may already hold the certificate);
  // the checklist is a study planner, not a gate.
  const canSendProof = !isLocked;
  // Only some certifications have in-app lessons and quizzes.
  const hasStudy = topics.some((topic) => topic.hasQuiz);
  const progressLabel = t('tracker.topicsProgress', { done: doneCount, total: topics.length });

  return (
    <>
      <Card>
        <Badge
          label={statusWithPercent(t, cert.status, doneCount, topics.length)}
          tone={cert.status === 'completed' ? 'primary' : 'neutral'}
        />
        <ProgressBar done={trackerPercent(cert.status, doneCount, topics.length)} total={100} label={progressLabel} />
        <ThemedText type="small" themeColor="textSecondary">
          {progressLabel}
        </ThemedText>
      </Card>

      {cert.reviewNote && cert.status === 'in_progress' ? (
        <Card>
          <ThemedText type="smallBold">{t('tracker.rejectedTitle')}</ThemedText>
          <ThemedText type="small">{t('tracker.rejectedReason', { reason: cert.reviewNote })}</ThemedText>
        </Card>
      ) : null}

      {hasStudy ? (
        <Card>
          <ThemedText type="smallBold">{t('study.bannerTitle')}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {t('study.bannerHint')}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {t('study.disclaimer')}
          </ThemedText>
        </Card>
      ) : null}

      <Card>
        <ThemedText type="smallBold">{t('tracker.checklistTitle')}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {isLocked ? t('tracker.lockedHint') : t('tracker.checklistHint')}
        </ThemedText>
        {topics.map((topic) =>
          topic.hasQuiz ? (
            // Ticked only by passing the quiz, so the row opens the lesson.
            <Link
              key={topic.id}
              href={{
                pathname: '/(student)/study/[certId]/[topicId]',
                params: { certId: cert.certificationId, topicId: topic.id },
              }}
              asChild>
              <Pressable
                accessibilityRole="link"
                accessibilityState={{ checked: topic.done }}
                style={styles.topicRow}>
                <View
                  style={[
                    styles.checkbox,
                    { borderColor: theme.primary, backgroundColor: topic.done ? theme.primary : 'transparent' },
                  ]}>
                  {topic.done ? (
                    <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
                      ✓
                    </ThemedText>
                  ) : null}
                </View>
                <View style={styles.topicTitle}>
                  <ThemedText>{isAr ? topic.titleAr : topic.titleEn}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {topic.quizLocked
                      ? `🔒 ${t('study.lockedRowHint')}`
                      : topic.timeLimitMinutes
                        ? t('study.examRowHint', { count: topic.questionCount, minutes: topic.timeLimitMinutes })
                        : t('study.lessonRowHint', { count: topic.questionCount })}
                    {topic.bestPercent !== null ? ` · ${t('study.bestScore', { percent: topic.bestPercent })}` : ''}
                  </ThemedText>
                </View>
                <ThemedText type="linkPrimary">{isAr ? '‹' : '›'}</ThemedText>
              </Pressable>
            </Link>
          ) : (
          <Pressable
            key={topic.id}
            disabled={isLocked || isBusy}
            onPress={() => onToggle(topic)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: topic.done, disabled: isLocked || isBusy }}
            accessibilityHint={topic.done ? t('tracker.topicDone') : t('tracker.topicNotDone')}
            style={styles.topicRow}>
            <View
              style={[
                styles.checkbox,
                { borderColor: theme.primary, backgroundColor: topic.done ? theme.primary : 'transparent' },
              ]}>
              {topic.done ? (
                <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
                  ✓
                </ThemedText>
              ) : null}
            </View>
            <ThemedText style={styles.topicTitle} themeColor={isLocked ? 'textSecondary' : 'text'}>
              {isAr ? topic.titleAr : topic.titleEn}
            </ThemedText>
          </Pressable>
          ),
        )}
      </Card>

      {canSendProof ? (
        <Card>
          <ThemedText type="smallBold">{t('tracker.proofTitle')}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {t('tracker.proofHint')}
          </ThemedText>
          <TextInput
            value={props.credentialId}
            onChangeText={props.onChangeCredentialId}
            placeholder={t('tracker.credentialId')}
            accessibilityLabel={t('tracker.credentialId')}
            placeholderTextColor={theme.textSecondary}
            autoCapitalize="characters"
            autoCorrect={false}
            style={[styles.input, { color: theme.text, backgroundColor: theme.background }]}
          />
          <TextInput
            value={props.credentialUrl}
            onChangeText={props.onChangeCredentialUrl}
            placeholder={t('tracker.credentialUrl')}
            accessibilityLabel={t('tracker.credentialUrl')}
            placeholderTextColor={theme.textSecondary}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            style={[styles.input, { color: theme.text, backgroundColor: theme.background }]}
          />
          {props.proofError ? (
            <ThemedText type="small" accessibilityLiveRegion="polite">
              {props.proofError}
            </ThemedText>
          ) : null}
          <Pressable
            disabled={isBusy}
            onPress={props.onSubmitProof}
            style={[styles.primaryButton, { backgroundColor: theme.primary, opacity: isBusy ? 0.6 : 1 }]}>
            <ThemedText style={{ color: theme.onPrimary }} type="smallBold">
              {t('tracker.sendProof')}
            </ThemedText>
          </Pressable>
        </Card>
      ) : null}

      {cert.status === 'pending_review' ? (
        <Card>
          <ThemedText type="smallBold">{t('tracker.pendingMessage')}</ThemedText>
          {cert.credentialId ? (
            <ThemedText type="small" themeColor="textSecondary">
              {t('tracker.submittedCredential', { id: cert.credentialId })}
            </ThemedText>
          ) : null}
        </Card>
      ) : null}

      {cert.status === 'completed' ? (
        <Card>
          <ThemedText type="smallBold" style={{ color: theme.primary }}>
            {t('tracker.completedMessage', {
              date: cert.completedAt ? new Date(cert.completedAt).toLocaleDateString(i18n.language) : '—',
            })}
          </ThemedText>
          {cert.credentialId ? (
            <ThemedText type="small" themeColor="textSecondary">
              {t('tracker.submittedCredential', { id: cert.credentialId })}
            </ThemedText>
          ) : null}
        </Card>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  primaryButton: { borderRadius: Spacing.two, paddingVertical: Spacing.two, alignItems: 'center' },
  topicRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.one, minHeight: 44 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topicTitle: { flex: 1 },
  input: { borderRadius: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, fontSize: 16 },
});
