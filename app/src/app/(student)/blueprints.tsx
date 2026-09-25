import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Badge, Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { getBlueprints } from '@/mock/api';
import type { Blueprint } from '@/mock/types';

export default function BlueprintsScreen() {
  const { t } = useTranslation();
  const [blueprints, setBlueprints] = useState<Blueprint[]>([]);

  useEffect(() => {
    getBlueprints().then(setBlueprints);
  }, []);

  return (
    <Screen title={t('blueprints.title')}>
      {blueprints.map((blueprint) => (
        <Link key={blueprint.id} href={`/(student)/blueprints/${blueprint.id}`} asChild>
          <Pressable>
            <Card>
              <ThemedText type="smallBold">{blueprint.fullName}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {blueprint.currentRole} · {blueprint.employer}
              </ThemedText>
              {blueprint.isSample ? <Badge label={t('common.sampleProfile')} /> : null}
            </Card>
          </Pressable>
        </Link>
      ))}
    </Screen>
  );
}
