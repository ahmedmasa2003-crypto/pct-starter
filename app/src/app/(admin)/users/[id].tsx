import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { StudentProgressView } from '@/components/progress/student-progress-view';
import { useBackTarget } from '@/components/ui/back-button';
import { Screen } from '@/components/ui/screen';
import { getStudentProgressAdmin } from '@/mock/api';
import type { StudentProgress } from '@/mock/types';

// Admin: one student's full progress (any student).
export default function AdminUserProgressScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const backTo = useBackTarget('/(admin)/users');
  const [progress, setProgress] = useState<StudentProgress | null>(null);

  useEffect(() => {
    getStudentProgressAdmin(Number(id)).then(setProgress);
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
