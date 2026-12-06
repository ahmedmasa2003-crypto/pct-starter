import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Badge, Card } from '@/components/ui/primitives';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import {
  getCertifications,
  getMyCerts,
  getRoadmapDetail,
  getSavedRoadmaps,
  saveRoadmap,
} from '@/mock/api';
import type { Certification, Roadmap, RoadmapStep, UserCert } from '@/mock/types';
import { statusWithPercent } from '@/utils/tracker-progress';

interface RoadmapBodyProps {
  roadmapId: number;
  // Where Back goes from a certification page opened from a step.
  backTo: string;
  // Show the roadmap title above the description (the list page does; the detail page has its own).
  showTitle?: boolean;
  onLoaded?: (roadmap: Roadmap | null) => void;
}

// A roadmap's description, Save button and its steps (one card per certification).
// Used by the roadmaps list (shown right under the chosen domain) and by the detail page.
export function RoadmapBody({ roadmapId, backTo, showTitle = false, onLoaded }: RoadmapBodyProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { user } = useAuth();
  const isAr = i18n.language === 'ar';

  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [steps, setSteps] = useState<RoadmapStep[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [myCerts, setMyCerts] = useState<UserCert[]>([]);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    getRoadmapDetail(roadmapId).then((detail) => {
      setRoadmap(detail?.roadmap ?? null);
      setSteps(detail?.steps ?? []);
      onLoaded?.(detail?.roadmap ?? null);
    });
    getCertifications().then(setCertifications);
    // onLoaded is only a notification; it must not re-run the load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roadmapId]);

  useEffect(() => {
    if (!user) return;
    getMyCerts(user.id).then(setMyCerts);
    getSavedRoadmaps(user.id).then((ids) => setIsSaved(ids.includes(roadmapId)));
  }, [user, roadmapId]);

  if (!roadmap) return null;

  async function handleSave() {
    if (!user) return;
    await saveRoadmap(user.id, roadmapId);
    setIsSaved(true);
  }

  return (
    <>
      {showTitle ? <ThemedText type="smallBold">{isAr ? roadmap.titleAr : roadmap.titleEn}</ThemedText> : null}
      <ThemedText themeColor="textSecondary">{isAr ? roadmap.descriptionAr : roadmap.descriptionEn}</ThemedText>

      <Pressable
        disabled={isSaved}
        onPress={handleSave}
        style={[styles.saveButton, { backgroundColor: isSaved ? theme.backgroundSelected : theme.primary }]}>
        <ThemedText style={{ color: isSaved ? theme.textSecondary : theme.onPrimary }} type="smallBold">
          {isSaved ? t('roadmaps.savedRoadmap') : t('roadmaps.saveRoadmap')}
        </ThemedText>
      </Pressable>

      {steps.map((step) => {
        const certification = certifications.find((cert) => cert.id === step.certificationId);
        const tracked = myCerts.find((row) => row.certificationId === step.certificationId) ?? null;
        // Each step opens the same certification page the catalogue uses
        // (details, checklist, add to tracker). "back" tells that page to
        // return here instead of to the catalogue.
        return (
          <Link
            key={step.id}
            href={{
              pathname: '/(student)/catalogue/[id]',
              params: { id: step.certificationId, back: backTo },
            }}
            asChild>
            <Pressable accessibilityRole="link">
              <Card>
                <ThemedText type="small" themeColor="textSecondary">
                  {t('roadmaps.step', { number: step.stepOrder })}
                </ThemedText>
                <ThemedText type="smallBold">{certification?.name}</ThemedText>
                {certification ? (
                  <ThemedText type="small" themeColor="textSecondary">
                    {certification.provider} · {t(`difficulty.${certification.difficulty}`)} ·{' '}
                    {t('catalogue.studyWeeks', { count: certification.studyWeeks })}
                  </ThemedText>
                ) : null}
                <ThemedText type="small" themeColor="textSecondary">
                  {isAr ? step.noteAr : step.noteEn}
                </ThemedText>
                <View style={styles.stepFooter}>
                  <Badge
                    label={
                      tracked
                        ? statusWithPercent(t, tracked.status, tracked.topicsDone, tracked.topicsTotal)
                        : t('roadmaps.notTracked')
                    }
                    tone={tracked?.status === 'completed' ? 'primary' : 'neutral'}
                  />
                  <ThemedText type="linkPrimary">
                    {t('roadmaps.viewDetails')} {isAr ? '‹' : '›'}
                  </ThemedText>
                </View>
              </Card>
            </Pressable>
          </Link>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  saveButton: { borderRadius: Spacing.two, paddingVertical: Spacing.two, alignItems: 'center' },
  stepFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: Spacing.two },
});
