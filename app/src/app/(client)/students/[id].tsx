import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { StudentProgressView } from '@/components/progress/student-progress-view';
import { useBackTarget } from '@/components/ui/back-button';
import { Screen } from '@/components/ui/screen';
import { getClientStudentProgress } from '@/mock/api';
import type { StudentProgress } from '@/mock/types';

// Client: one of the institution's own students — the same progress view the
// admin sees (the server refuses students from other institutions).
export default function ClientStudentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const backTo = useBackTarget('/(client)/students');
  const [progress, setProgress] = useState<StudentProgress | null>(null);

  useEffect(() => {
    getClientStudentProgress(Number(id)).then(setProgress);
  }, [id]);

  if (!progress) {
    return <Screen backTo={backTo} title={t('progress.title')} />;
  }
  return (
    <Screen backTo={backTo} title={progress.student.fullName}>
      <StudentProgressView progress={progress} />
    </Screen>
  );
}
