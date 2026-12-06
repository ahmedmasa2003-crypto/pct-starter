import { useEffect, useState } from 'react';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { RoadmapBody } from '@/components/roadmap/roadmap-body';
import { Badge, Card, EmptyState } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getCertifications, getDomains, getRoadmaps } from '@/mock/api';
import type { Certification, Domain, Roadmap } from '@/mock/types';

export default function RoadmapsScreen() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const [domains, setDomains] = useState<Domain[]>([]);
  const [activeDomainId, setActiveDomainId] = useState<number | undefined>(undefined);
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  // The old catalogue lives here now: typing in the search box lists matching certifications.
  const [search, setSearch] = useState('');
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const isSearching = search.trim().length > 0;
  const theme = useTheme();

  useEffect(() => {
    getDomains().then((list) => {
      setDomains(list);
      setActiveDomainId(list[0]?.id);
    });
  }, []);

  useEffect(() => {
    if (!isSearching) return;
    getCertifications({ search: search.trim() }).then(setCertifications);
  }, [search, isSearching]);

  const domainName = (id: number) => {
    const domain = domains.find((d) => d.id === id);
    return domain ? (isAr ? domain.nameAr : domain.nameEn) : '';
  };

  useEffect(() => {
    getRoadmaps(activeDomainId).then(setRoadmaps);
  }, [activeDomainId]);

  return (
    <Screen title={t('roadmaps.title')}>
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder={t('catalogue.searchPlaceholder')}
        placeholderTextColor={theme.textSecondary}
        style={[styles.search, { color: theme.text, backgroundColor: theme.backgroundElement }]}
      />

      {isSearching ? (
        certifications.length === 0 ? (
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
        )
      ) : (
        <>
          <View style={styles.tabRow}>
            {domains.map((domain) => (
              <DomainTab
                key={domain.id}
                label={isAr ? domain.nameAr : domain.nameEn}
                active={domain.id === activeDomainId}
                onPress={() => setActiveDomainId(domain.id)}
              />
            ))}
          </View>

          {/* The chosen domain's roadmap opens right here, no second tap needed. */}
          {roadmaps.map((roadmap) => (
            <RoadmapBody key={roadmap.id} roadmapId={roadmap.id} backTo="/(student)/roadmaps" showTitle />
          ))}
        </>
      )}
    </Screen>
  );
}

function DomainTab({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.tab, { backgroundColor: active ? theme.primarySurface : theme.backgroundElement }]}>
      <ThemedText type="small" style={active ? { color: theme.primary } : undefined}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  search: { borderRadius: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, fontSize: 16, width: '100%' },
  // The title takes the free space and wraps, so the badge always stays inside the card.
  certHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.two },
  certTitle: { flex: 1 },
  tabRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  tab: { borderRadius: Spacing.five, paddingHorizontal: Spacing.three, paddingVertical: Spacing.one },
});
