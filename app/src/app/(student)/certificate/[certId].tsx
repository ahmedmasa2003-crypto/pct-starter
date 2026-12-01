import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CertificateCard } from '@/components/certificate/certificate-card';
import { ExternalLink } from '@/components/external-link';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { certificateImageUrl, getMyCertificate } from '@/mock/api';
import type { Certificate } from '@/mock/types';

// The student's PCT certificate for one completed (approved) course.
export default function MyCertificateScreen() {
  const { certId } = useLocalSearchParams<{ certId: string }>();
  const certificationId = Number(certId);
  const { t, i18n } = useTranslation();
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
    </Screen>
  );
}
