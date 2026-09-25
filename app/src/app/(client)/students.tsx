import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Badge, Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getClientStudents, getDomains } from '@/mock/api';
import type { Domain, StudentSummary } from '@/mock/types';

export default function ClientStudentsScreen() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [domains, setDomains] = useState<Domain[]>([]);
  const [domainId, setDomainId] = useState<number | undefined>(undefined);

  useEffect(() => {
    getDomains().then(setDomains);
  }, []);

  useEffect(() => {
    getClientStudents({ domainId }).then(setStudents);
  }, [domainId]);

  return (
    <Screen title={t('client.studentProgress')}>
      <View style={styles.filterRow}>
        <FilterChip label={t('catalogue.all')} active={domainId === undefined} onPress={() => setDomainId(undefined)} />
        {domains.map((domain) => (
          <FilterChip
            key={domain.id}
            label={isAr ? domain.nameAr : domain.nameEn}
            active={domainId === domain.id}
            onPress={() => setDomainId(domain.id)}
          />
        ))}
      </View>

      {students.map((student) => (
        <Link key={student.id} href={`/(client)/students/${student.id}`} asChild>
          <Pressable>
            <Card style={styles.row}>
              <View style={styles.rowInfo}>
                <ThemedText type="smallBold">{student.fullName}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {student.completedCount} {t('dashboard.completed').toLowerCase()} · {student.inProgressCount}{' '}
                  {t('dashboard.inProgress').toLowerCase()}
                </ThemedText>
              </View>
              <Badge label={`${student.completionPercent}%`} tone="primary" />
            </Card>
          </Pressable>
        </Link>
      ))}
    </Screen>
  );
}

function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        { borderColor: active ? theme.primary : theme.backgroundSelected, backgroundColor: active ? theme.primarySurface : 'transparent' },
      ]}>
      <ThemedText type="small" style={active ? { color: theme.primary } : undefined}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: { borderWidth: 1, borderRadius: Spacing.five, paddingHorizontal: Spacing.three, paddingVertical: Spacing.one },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowInfo: { gap: Spacing.one },
});
