import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { RoadmapBody } from '@/components/roadmap/roadmap-body';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getDomains, getRoadmaps } from '@/mock/api';
import type { Domain, Roadmap } from '@/mock/types';

export default function RoadmapsScreen() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const [domains, setDomains] = useState<Domain[]>([]);
  const [activeDomainId, setActiveDomainId] = useState<number | undefined>(undefined);
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);

  useEffect(() => {
    getDomains().then((list) => {
      setDomains(list);
      setActiveDomainId(list[0]?.id);
    });
  }, []);

  useEffect(() => {
    getRoadmaps(activeDomainId).then(setRoadmaps);
  }, [activeDomainId]);

  return (
    <Screen title={t('roadmaps.title')}>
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
  tabRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  tab: { borderRadius: Spacing.five, paddingHorizontal: Spacing.three, paddingVertical: Spacing.one },
});
