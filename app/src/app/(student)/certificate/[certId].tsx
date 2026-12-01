import { Link, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { CertificateCard } from '@/components/certificate/certificate-card';
import { ExternalLink } from '@/components/external-link';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { certificateImageUrl, getMyCertificate } from '@/mock/api';
import type { Certificate } from '@/mock/types';

// The student's PCT certificate for one completed (approved) course.
export default function MyCertificateScreen() {
  const { certId } = useLocalSearchParams<{ certId: string }>();
  const certificationId = Number(certId);
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const [certificate, setCertificate] = useState<Certificate | null>(null);

  useEffect(() => {
    getMyCertificate(certificationId).then(setCertificate);
  }, [certificationId]);

  const backTo = `/(student)/catalogue/${certificationId}`;
  if (!certificate) {
    return <Screen backTo={backTo} title={t('certificate.screenTitle')} />;
  }

  const arrow = i18n.dir() === 'rtl' ? '‹' : '›';
  return (
    <Screen backTo={backTo} title={t('certificate.screenTitle')}>
      <CertificateCard certificate={certificate} />

      <Card>
        <ThemedText type="smallBold">{t('certificate.imageTitle')}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {t('certificate.imageHint')}
        </ThemedText>
        <ExternalLink href={certificateImageUrl(certificate.verificationCode) as `https://${string}`}>
          <ThemedText type="linkPrimary">
            {t('certificate.openImage')} {arrow}
          </ThemedText>
        </ExternalLink>
      </Card>

      <Card>
        <ThemedText type="smallBold">{t('certificate.shareTitle')}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {t('certificate.shareHint')}
        </ThemedText>
        <Link
          href={{
            pathname: '/verify',
            params: { code: certificate.verificationCode, back: `/(student)/certificate/${certificationId}` },
          }}
          asChild>
          <Pressable accessibilityRole="link" style={styles.link}>
            <ThemedText type="linkPrimary" style={{ color: theme.primary }}>
              {t('certificate.tryVerify')} {arrow}
            </ThemedText>
          </Pressable>
        </Link>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', paddingVertical: Spacing.one },
});
