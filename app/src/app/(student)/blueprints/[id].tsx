import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { useBackTarget } from '@/components/ui/back-button';
import { Badge, Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { getBlueprintDetail } from '@/mock/api';
import type { Blueprint, BlueprintCert, Certification } from '@/mock/types';

type CertRow = BlueprintCert & { certification: Certification };

export default function BlueprintDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const backTo = useBackTarget('/(student)/blueprints');

  const [blueprint, setBlueprint] = useState<Blueprint | null>(null);
  const [certs, setCerts] = useState<CertRow[]>([]);

  useEffect(() => {
    getBlueprintDetail(Number(id)).then((detail) => {
      setBlueprint(detail?.blueprint ?? null);
      setCerts(detail?.certs ?? []);
    });
  }, [id]);

  if (!blueprint) {
    return <Screen backTo={backTo} />;
  }

  return (
    <Screen backTo={backTo} title={blueprint.fullName}>
      <ThemedText themeColor="textSecondary">
        {blueprint.currentRole} · {blueprint.employer}
      </ThemedText>
      {blueprint.isSample ? <Badge label={t('common.sampleProfile')} /> : null}
      <ThemedText>{blueprint.bio}</ThemedText>

      <ThemedText type="smallBold">{t('blueprints.timeline')}</ThemedText>
      {certs.map((row) => (
        <Card key={row.id}>
          <ThemedText type="smallBold">{row.certification.name}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {row.achievedDate}
          </ThemedText>
        </Card>
      ))}
    </Screen>
  );
}
