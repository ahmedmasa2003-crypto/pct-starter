import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Badge, Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { activateUser, deleteUser, listUsersAdmin, resetUserPassword, suspendUser } from '@/mock/api';
import type { StudentSummary } from '@/mock/types';

export default function AdminUsersScreen() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const theme = useTheme();
  const [users, setUsers] = useState<StudentSummary[]>([]);
  const [search, setSearch] = useState('');
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  function refresh() {
    listUsersAdmin().then(setUsers);
  }

  useEffect(refresh, []);

  const filtered = users.filter(
    (user) =>
      user.fullName.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()),
  );

  async function handleToggleStatus(user: StudentSummary) {
    if (user.status === 'active') {
      await suspendUser(user.id);
    } else {
      await activateUser(user.id);
    }
    refresh();
  }

  async function handleResetPassword(id: number) {
    const tempPassword = await resetUserPassword(id);
    setResetMessage(tempPassword);
  }

  async function handleDelete(id: number) {
    await deleteUser(id);
    refresh();
  }

  return (
    <Screen title={t('admin.manageUsers')}>
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder={t('common.search')}
        placeholderTextColor={theme.textSecondary}
        style={[styles.search, { color: theme.text, backgroundColor: theme.backgroundElement }]}
      />

      {resetMessage ? (
        <Card>
          <ThemedText type="small">{resetMessage}</ThemedText>
        </Card>
      ) : null}

      {filtered.map((user) => (
        <Card key={user.id} style={styles.row}>
          <View style={styles.rowInfo}>
            <ThemedText type="smallBold">{user.fullName}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {/* registeredAt is a raw ISO timestamp from the API; show it as a short local date. */}
              {user.email} · {t('admin.joinedOn', { date: new Date(user.registeredAt).toLocaleDateString(i18n.language) })} ·{' '}
              {user.certsTracked} {t('dashboard.tracked').toLowerCase()}
            </ThemedText>
            <Badge label={user.status} tone={user.status === 'active' ? 'primary' : 'neutral'} />
          </View>
          <View style={styles.rowActions}>
            {user.role === 'student' ? (
              <Link href={{ pathname: '/(admin)/users/[id]', params: { id: user.id } }} asChild>
                <Pressable accessibilityRole="link">
                  <ThemedText type="small" style={{ color: theme.primary }}>
                    {t('admin.viewProgress')} {isAr ? '‹' : '›'}
                  </ThemedText>
                </Pressable>
              </Link>
            ) : null}
            <Pressable onPress={() => handleToggleStatus(user)}>
              <ThemedText type="small" style={{ color: theme.primary }}>
                {t(user.status === 'active' ? 'admin.suspend' : 'admin.activate')}
              </ThemedText>
            </Pressable>
            <Pressable onPress={() => handleResetPassword(user.id)}>
              <ThemedText type="small" themeColor="textSecondary">
                {t('admin.resetPassword')}
              </ThemedText>
            </Pressable>
            <Pressable onPress={() => handleDelete(user.id)}>
              <ThemedText type="small" themeColor="textSecondary">
                {t('common.delete')}
              </ThemedText>
            </Pressable>
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { borderRadius: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, fontSize: 16, width: '100%' },
  row: { gap: Spacing.two },
  rowInfo: { gap: Spacing.one },
  rowActions: { flexDirection: 'row', gap: Spacing.three, flexWrap: 'wrap' },
});
