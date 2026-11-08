import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { useBackTarget } from '@/components/ui/back-button';
import { Badge, Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { getClientStudentDetail } from '@/mock/api';
import type { Certification, StudentSummary, TrackerStatus } from '@/mock/types';
import { statusWithPercent } from '@/utils/tracker-progress';

interface TrackedRow {
  certification: Certification;
  status: TrackerStatus;
  topicsDone: number;
  topicsTotal: number;
}

export default function ClientStudentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const backTo = useBackTarget('/(client)/students');

  const [student, setStudent] = useState<StudentSummary | null>(null);
  const [tracked, setTracked] = useState<TrackedRow[]>([]);

  useEffect(() => {
    getClientStudentDetail(Number(id)).then((detail) => {
      setStudent(detail?.student ?? null);
      setTracked(detail?.tracked ?? []);
    });
  }, [id]);

  if (!student) {
    return <Screen backTo={backTo} />;
  }

  return (
    <Screen backTo={backTo} title={student.fullName}>
      <ThemedText themeColor="textSecondary">{student.email}</ThemedText>
      <Badge label={`${student.completionPercent}%`} tone="primary" />

      {tracked.map((row) => (
        <Card key={row.certification.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <ThemedText type="smallBold">{row.certification.name}</ThemedText>
          <Badge label={statusWithPercent(t, row.status, row.topicsDone, row.topicsTotal)} tone="primary" />
        </Card>
      ))}
    </Screen>
  );
}
