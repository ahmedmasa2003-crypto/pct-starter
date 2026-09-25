import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Badge, Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { createBlueprint, deleteBlueprint, listBlueprintsAdmin, togglePublishBlueprint } from '@/mock/api';
import type { Blueprint } from '@/mock/types';

export default function AdminBlueprintsScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const [blueprints, setBlueprints] = useState<Blueprint[]>([]);
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('');
  const [employer, setEmployer] = useState('');

  function refresh() {
    listBlueprintsAdmin().then(setBlueprints);
  }

  useEffect(refresh, []);

  async function handleCreate() {
    if (!fullName.trim() || !role.trim() || !employer.trim()) return;
    await createBlueprint({
      fullName: fullName.trim(),
      currentRole: role.trim(),
      employer: employer.trim(),
      bio: '',
      photoUrl: null,
      status: 'draft',
    });
    setFullName('');
    setRole('');
    setEmployer('');
    refresh();
  }

  async function handleTogglePublish(id: number) {
    await togglePublishBlueprint(id);
    refresh();
  }

  async function handleDelete(id: number) {
    await deleteBlueprint(id);
    refresh();
  }

  return (
    <Screen title={t('admin.manageBlueprints')}>
      <Card>
        <TextInput
          value={fullName}
          onChangeText={setFullName}
          placeholder={t('auth.fullName')}
          placeholderTextColor={theme.textSecondary}
          style={[styles.input, { color: theme.text }]}
        />
        <TextInput
          value={role}
          onChangeText={setRole}
          placeholder="Role"
          placeholderTextColor={theme.textSecondary}
          style={[styles.input, { color: theme.text }]}
        />
        <TextInput
          value={employer}
          onChangeText={setEmployer}
          placeholder="Employer"
          placeholderTextColor={theme.textSecondary}
          style={[styles.input, { color: theme.text }]}
        />
        <Pressable onPress={handleCreate} style={[styles.button, { backgroundColor: theme.primary }]}>
          <ThemedText style={{ color: theme.onPrimary }} type="smallBold">
            {t('common.save')}
          </ThemedText>
        </Pressable>
      </Card>

      {blueprints.map((blueprint) => (
        <Card key={blueprint.id} style={styles.row}>
          <View style={styles.rowInfo}>
            <ThemedText type="smallBold">{blueprint.fullName}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {blueprint.currentRole} · {blueprint.employer}
            </ThemedText>
            <Badge label={blueprint.status} tone={blueprint.status === 'published' ? 'primary' : 'neutral'} />
          </View>
          <View style={styles.rowActions}>
            <Pressable onPress={() => handleTogglePublish(blueprint.id)}>
              <ThemedText type="small" style={{ color: theme.primary }}>
                {t(blueprint.status === 'published' ? 'admin.unpublish' : 'admin.publish')}
              </ThemedText>
            </Pressable>
            <Pressable onPress={() => handleDelete(blueprint.id)}>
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
  input: { borderRadius: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, fontSize: 16 },
  button: { borderRadius: Spacing.two, paddingVertical: Spacing.two, alignItems: 'center' },
  row: { gap: Spacing.two },
  rowInfo: { gap: Spacing.one },
  rowActions: { flexDirection: 'row', gap: Spacing.three },
});
