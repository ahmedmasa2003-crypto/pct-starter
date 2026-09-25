import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Badge, Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { getDomains, getRoadmaps, getSavedRoadmaps } from '@/mock/api';
import type { Domain, Roadmap } from '@/mock/types';

export default function RoadmapsScreen() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const isAr = i18n.language === 'ar';

  const [domains, setDomains] = useState<Domain[]>([]);
  const [activeDomainId, setActiveDomainId] = useState<number | undefined>(undefined);
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [savedIds, setSavedIds] = useState<number[]>([]);

  useEffect(() => {
    getDomains().then((list) => {
      setDomains(list);
      setActiveDomainId(list[0]?.id);
    });
  }, []);

  useEffect(() => {
    getRoadmaps(activeDomainId).then(setRoadmaps);
  }, [activeDomainId]);

  useEffect(() => {
    if (!user) return;
    getSavedRoadmaps(user.id).then(setSavedIds);
  }, [user]);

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

      {roadmaps.map((roadmap) => (
        <Link key={roadmap.id} href={`/(student)/roadmaps/${roadmap.id}`} asChild>
          <Pressable>
            <Card>
              <View style={styles.roadmapHeader}>
                <ThemedText type="smallBold">{isAr ? roadmap.titleAr : roadmap.titleEn}</ThemedText>
                {savedIds.includes(roadmap.id) ? <Badge label={t('roadmaps.savedRoadmap')} tone="primary" /> : null}
              </View>
              <ThemedText type="small" themeColor="textSecondary">
                {isAr ? roadmap.descriptionAr : roadmap.descriptionEn}
              </ThemedText>
            </Card>
          </Pressable>
        </Link>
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
  roadmapHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
