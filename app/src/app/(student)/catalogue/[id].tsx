import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ExternalLink } from '@/components/external-link';
import { ThemedText } from '@/components/themed-text';
import { Badge, Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { addMyCert, getCertificationById } from '@/mock/api';
import type { Certification } from '@/mock/types';

export default function CertificationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { user } = useAuth();

  const [certification, setCertification] = useState<Certification | null>(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    getCertificationById(Number(id)).then((cert) => setCertification(cert ?? null));
  }, [id]);

  if (!certification) {
    return <Screen />;
  }

  const description = i18n.language === 'ar' ? certification.descriptionAr : certification.descriptionEn;

  async function handleAdd() {
    if (!user || !certification) return;
    await addMyCert(user.id, certification.id);
    setAdded(true);
  }

  return (
    <Screen title={certification.name}>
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

      <Pressable
        disabled={added}
        onPress={handleAdd}
        style={[styles.primaryButton, { backgroundColor: added ? theme.backgroundSelected : theme.primary }]}>
        <ThemedText style={{ color: added ? theme.textSecondary : theme.onPrimary }} type="smallBold">
          {added ? t('status.planned') : t('catalogue.addToTracker')}
        </ThemedText>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  primaryButton: { borderRadius: Spacing.two, paddingVertical: Spacing.two, alignItems: 'center' },
});
