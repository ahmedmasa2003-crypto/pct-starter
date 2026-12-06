import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { RoadmapBody } from '@/components/roadmap/roadmap-body';
import { useBackTarget } from '@/components/ui/back-button';
import { Screen } from '@/components/ui/screen';
import type { Roadmap } from '@/mock/types';

export default function RoadmapDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { i18n } = useTranslation();
  const backTo = useBackTarget('/(student)/roadmaps');
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);

  return (
    <Screen backTo={backTo} title={roadmap ? (i18n.language === 'ar' ? roadmap.titleAr : roadmap.titleEn) : undefined}>
      <RoadmapBody roadmapId={Number(id)} backTo={`/(student)/roadmaps/${id}`} onLoaded={setRoadmap} />
    </Screen>
  );
}
