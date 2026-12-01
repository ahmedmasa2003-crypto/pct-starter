import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Spacing } from '@/constants/theme';
import type { Certificate } from '@/mock/types';

// Fixed "paper" colours: a certificate looks the same (white with green) in
// light and dark mode, like the printed image. All pairs meet WCAG AA contrast
// on white.
const PAPER = '#FFFFFF';
const GREEN = '#15803D';
const DARK_GREEN = '#14532D';
const INK = '#111827';
const GREY = '#4B5563';

// The PCT certificate of completion shown inside the app. The same design is
// also available as an image file from the server (certificateImageUrl).
// PCT's own design — it never copies a provider's certificate or logo.
export function CertificateCard({ certificate }: { certificate: Certificate }) {
  const { t, i18n } = useTranslation();
  const date = certificate.completedAt
    ? new Date(certificate.completedAt).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric' })
    : '';

  return (
    <View style={styles.outer} accessible accessibilityLabel={t('certificate.a11yLabel', { name: certificate.studentName, course: certificate.certificationName })}>
      <View style={styles.inner}>
        <View style={styles.badge}>
          <Text style={styles.badgeCheck}>✓</Text>
        </View>
        <Text style={styles.brand}>{t('certificate.brand')}</Text>
        <Text style={styles.title}>{t('certificate.title')}</Text>

        <Text style={styles.small}>{t('certificate.certifiesThat')}</Text>
        <Text style={styles.name}>{certificate.studentName}</Text>
        <Text style={styles.small}>{t('certificate.hasCompleted')}</Text>
        <Text style={styles.course}>{certificate.certificationName}</Text>
        <Text style={styles.small}>
          {t('certificate.providerLine', { provider: certificate.provider })}
          {date ? ` · ${t('certificate.completedOn', { date })}` : ''}
        </Text>

        <Text style={[styles.small, styles.codeLabel]}>{t('certificate.codeLabel')}</Text>
        <Text style={styles.code} selectable>
          {certificate.verificationCode}
        </Text>

        <Text style={styles.note}>{t('certificate.disclaimer', { provider: certificate.provider })}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { backgroundColor: PAPER, borderColor: GREEN, borderWidth: 6, borderRadius: Spacing.three, padding: Spacing.two },
  inner: {
    borderColor: GREEN,
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingVertical: Spacing.four,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    gap: Spacing.two,
  },
  badge: { width: 52, height: 52, borderRadius: 26, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' },
  badgeCheck: { color: PAPER, fontSize: 28, fontWeight: '700' },
  brand: { color: GREEN, fontWeight: '700', letterSpacing: 1.5, fontSize: 13, textAlign: 'center' },
  title: { color: DARK_GREEN, fontWeight: '700', fontSize: 24, letterSpacing: 1.5, textAlign: 'center' },
  small: { color: GREY, fontSize: 14, textAlign: 'center' },
  name: { color: INK, fontWeight: '700', fontSize: 28, textAlign: 'center' },
  course: { color: DARK_GREEN, fontWeight: '600', fontSize: 18, textAlign: 'center' },
  codeLabel: { marginTop: Spacing.two },
  code: { color: INK, fontWeight: '700', fontSize: 18, letterSpacing: 2, fontFamily: 'monospace', textAlign: 'center' },
  note: { color: GREY, fontSize: 11, textAlign: 'center', marginTop: Spacing.two },
});
