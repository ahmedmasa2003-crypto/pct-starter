import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { exportReport } from '@/mock/api';

const REPORT_TYPES = [
  { key: 'domain-distribution', labelKey: 'client.topDomain' },
  { key: 'completion-rate', labelKey: 'client.completionRate' },
  { key: 'provider-breakdown', labelKey: 'catalogue.filterProvider' },
] as const;

export default function ClientReportsScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const [lastExport, setLastExport] = useState<string | null>(null);

  async function handleExport(type: (typeof REPORT_TYPES)[number]['key'], format: 'csv' | 'pdf') {
    const result = await exportReport(type, format);
    setLastExport(result.fileName);
  }

  return (
    <Screen title={t('nav.reports')}>
      {lastExport ? (
        <Card>
          <ThemedText type="small">{lastExport}</ThemedText>
        </Card>
      ) : null}

      {REPORT_TYPES.map((report) => (
        <Card key={report.key}>
          <ThemedText type="smallBold">{t(report.labelKey)}</ThemedText>
          <View style={styles.buttonRow}>
            <Pressable
              onPress={() => handleExport(report.key, 'csv')}
              style={[styles.button, { backgroundColor: theme.primary }]}>
              <ThemedText style={{ color: theme.onPrimary }} type="smallBold">
                {t('client.exportCsv')}
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={() => handleExport(report.key, 'pdf')}
              style={[styles.button, { backgroundColor: theme.backgroundSelected }]}>
              <ThemedText type="smallBold">{t('client.exportPdf')}</ThemedText>
            </Pressable>
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  buttonRow: { flexDirection: 'row', gap: Spacing.two },
  button: { borderRadius: Spacing.two, paddingVertical: Spacing.two, paddingHorizontal: Spacing.three, alignItems: 'center' },
});
