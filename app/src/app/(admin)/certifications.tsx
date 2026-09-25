import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Badge, Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  createCertification,
  deleteCertification,
  getDomains,
  listCertificationsAdmin,
  updateCertification,
} from '@/mock/api';
import type { Certification, Difficulty, Domain } from '@/mock/types';

const DIFFICULTIES: Difficulty[] = ['beginner', 'intermediate', 'advanced'];

export default function AdminCertificationsScreen() {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const isAr = i18n.language === 'ar';

  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [domains, setDomains] = useState<Domain[]>([]);
  const [newName, setNewName] = useState('');
  const [newProvider, setNewProvider] = useState('');

  function refresh() {
    listCertificationsAdmin().then(setCertifications);
  }

  useEffect(() => {
    refresh();
    getDomains().then(setDomains);
  }, []);

  async function handleAdd() {
    if (!newName.trim() || !newProvider.trim() || !domains[0]) return;
    await createCertification({
      name: newName.trim(),
      provider: newProvider.trim(),
      domainId: domains[0].id,
      difficulty: 'beginner',
      studyWeeks: 4,
      examUrl: 'https://example.com',
      descriptionEn: '',
      descriptionAr: '',
    });
    setNewName('');
    setNewProvider('');
    refresh();
  }

  async function handleCycleDifficulty(cert: Certification) {
    const nextIndex = (DIFFICULTIES.indexOf(cert.difficulty) + 1) % DIFFICULTIES.length;
    await updateCertification(cert.id, { difficulty: DIFFICULTIES[nextIndex] });
    refresh();
  }

  async function handleDelete(id: number) {
    await deleteCertification(id);
    refresh();
  }

  return (
    <Screen title={t('admin.manageCertifications')}>
      <Card>
        <ThemedText type="smallBold">{t('admin.addCertification')}</ThemedText>
        <TextInput
          value={newName}
          onChangeText={setNewName}
          placeholder={t('nav.certifications')}
          placeholderTextColor={theme.textSecondary}
          style={[styles.input, { color: theme.text }]}
        />
        <TextInput
          value={newProvider}
          onChangeText={setNewProvider}
          placeholder={t('catalogue.filterProvider')}
          placeholderTextColor={theme.textSecondary}
          style={[styles.input, { color: theme.text }]}
        />
        <Pressable onPress={handleAdd} style={[styles.button, { backgroundColor: theme.primary }]}>
          <ThemedText style={{ color: theme.onPrimary }} type="smallBold">
            {t('admin.addCertification')}
          </ThemedText>
        </Pressable>
      </Card>

      {certifications.map((cert) => {
        const domain = domains.find((d) => d.id === cert.domainId);
        return (
          <Card key={cert.id} style={styles.row}>
            <View style={styles.rowInfo}>
              <ThemedText type="smallBold">{cert.name}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {cert.provider} · {domain ? (isAr ? domain.nameAr : domain.nameEn) : ''}
              </ThemedText>
              <Pressable onPress={() => handleCycleDifficulty(cert)}>
                <Badge label={t(`difficulty.${cert.difficulty}`)} tone="primary" />
              </Pressable>
            </View>
            <Pressable onPress={() => handleDelete(cert.id)}>
              <ThemedText type="small" themeColor="textSecondary">
                {t('common.delete')}
              </ThemedText>
            </Pressable>
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: { borderRadius: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, fontSize: 16 },
  button: { borderRadius: Spacing.two, paddingVertical: Spacing.two, alignItems: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowInfo: { gap: Spacing.one, flex: 1 },
});
