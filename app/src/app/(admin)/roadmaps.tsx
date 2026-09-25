import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getCertifications, listRoadmapsAdmin, removeRoadmapStep, reorderRoadmapStep } from '@/mock/api';
import type { Certification, Roadmap, RoadmapStep } from '@/mock/types';

type RoadmapWithSteps = Roadmap & { steps: RoadmapStep[] };

export default function AdminRoadmapsScreen() {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const isAr = i18n.language === 'ar';

  const [roadmaps, setRoadmaps] = useState<RoadmapWithSteps[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);

  function refresh() {
    listRoadmapsAdmin().then(setRoadmaps);
  }

  useEffect(() => {
    refresh();
    getCertifications().then(setCertifications);
  }, []);

  async function handleMove(stepId: number, direction: 'up' | 'down') {
    await reorderRoadmapStep(stepId, direction);
    refresh();
  }

  async function handleRemove(stepId: number) {
    await removeRoadmapStep(stepId);
    refresh();
  }

  return (
    <Screen title={t('admin.manageRoadmaps')}>
      {roadmaps.map((roadmap) => (
        <Card key={roadmap.id}>
          <ThemedText type="smallBold">{isAr ? roadmap.titleAr : roadmap.titleEn}</ThemedText>
          {roadmap.steps.map((step) => {
            const certification = certifications.find((cert) => cert.id === step.certificationId);
            return (
              <View key={step.id} style={styles.stepRow}>
                <ThemedText type="small" style={styles.stepText}>
                  {step.stepOrder}. {certification?.name}
                </ThemedText>
                <View style={styles.stepActions}>
                  <Pressable onPress={() => handleMove(step.id, 'up')}>
                    <ThemedText themeColor="textSecondary">↑</ThemedText>
                  </Pressable>
                  <Pressable onPress={() => handleMove(step.id, 'down')}>
                    <ThemedText themeColor="textSecondary">↓</ThemedText>
                  </Pressable>
                  <Pressable onPress={() => handleRemove(step.id)}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>
                      {t('common.delete')}
                    </ThemedText>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stepRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.one },
  stepText: { flex: 1 },
  stepActions: { flexDirection: 'row', gap: Spacing.three, alignItems: 'center' },
});
