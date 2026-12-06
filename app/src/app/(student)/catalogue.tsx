import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Badge, Card, EmptyState } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getCertifications, getDomains } from '@/mock/api';
import type { Certification, Domain } from '@/mock/types';

export default function CatalogueScreen() {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const isAr = i18n.language === 'ar';

  const [domains, setDomains] = useState<Domain[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [search, setSearch] = useState('');
  const [domainId, setDomainId] = useState<number | undefined>(undefined);

  useEffect(() => {
    getDomains().then(setDomains);
  }, []);

  useEffect(() => {
    getCertifications({ search, domainId }).then(setCertifications);
  }, [search, domainId]);

  const domainName = (id: number) => {
    const domain = domains.find((d) => d.id === id);
    if (!domain) return '';
    return isAr ? domain.nameAr : domain.nameEn;
  };

  return (
    <Screen title={t('catalogue.title')}>
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder={t('catalogue.searchPlaceholder')}
        placeholderTextColor={theme.textSecondary}
        style={[styles.search, { color: theme.text, backgroundColor: theme.backgroundElement }]}
      />

      <View style={styles.filterRow}>
        <FilterChip
          label={t('catalogue.all')}
          active={domainId === undefined}
          onPress={() => setDomainId(undefined)}
        />
        {domains.map((domain) => (
          <FilterChip
            key={domain.id}
            label={isAr ? domain.nameAr : domain.nameEn}
            active={domainId === domain.id}
            onPress={() => setDomainId(domain.id)}
          />
        ))}
      </View>

      {certifications.length === 0 ? (
        <EmptyState message={t('catalogue.searchPlaceholder')} />
      ) : (
        certifications.map((cert) => (
          <Link key={cert.id} href={`/(student)/catalogue/${cert.id}`} asChild>
            <Pressable>
              <Card>
                <View style={styles.certHeader}>
                  <ThemedText type="smallBold" style={styles.certTitle}>
                    {cert.name}
                  </ThemedText>
                  <Badge label={t(`difficulty.${cert.difficulty}`)} tone="primary" />
                </View>
                <ThemedText type="small" themeColor="textSecondary">
                  {cert.provider} · {domainName(cert.domainId)}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {t('catalogue.studyWeeks', { count: cert.studyWeeks })}
                </ThemedText>
              </Card>
            </Pressable>
          </Link>
        ))
      )}
    </Screen>
  );
}

function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        { borderColor: active ? theme.primary : theme.backgroundSelected, backgroundColor: active ? theme.primarySurface : 'transparent' },
      ]}>
      <ThemedText type="small" style={active ? { color: theme.primary } : undefined}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  search: { borderRadius: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, fontSize: 16, width: '100%' },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: { borderWidth: 1, borderRadius: Spacing.five, paddingHorizontal: Spacing.three, paddingVertical: Spacing.one },
  // The title takes the free space and wraps, so the badge always stays inside the card.
  certHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.two },
  certTitle: { flex: 1 },
});
