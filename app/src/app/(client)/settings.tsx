import { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/primitives';
import { useLogOutConfirm } from '@/components/ui/confirm-dialog';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getInstitutionSettings, regenerateJoinCode } from '@/mock/api';
import type { Institution } from '@/mock/types';

export default function ClientSettingsScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { askToLogOut, logOutDialog } = useLogOutConfirm();
  const [institution, setInstitution] = useState<Institution | null>(null);

  useEffect(() => {
    getInstitutionSettings().then(setInstitution);
  }, []);

  async function handleRegenerate() {
    const newCode = await regenerateJoinCode();
    setInstitution((current) => (current ? { ...current, joinCode: newCode } : current));
  }

  return (
    <Screen title={t('nav.settings')}>
      <Card>
        <ThemedText type="smallBold">{institution?.name}</ThemedText>
        <ThemedText themeColor="textSecondary">{t('client.joinCode')}</ThemedText>
        <ThemedText type="title">{institution?.joinCode}</ThemedText>
        <Pressable onPress={handleRegenerate} style={[styles.button, { backgroundColor: theme.backgroundSelected }]}>
          <ThemedText type="smallBold">{t('client.regenerateCode')}</ThemedText>
        </Pressable>
      </Card>

      <Pressable onPress={askToLogOut} style={[styles.button, { backgroundColor: theme.backgroundSelected }]}>
        <ThemedText type="smallBold">{t('common.logOut')}</ThemedText>
      </Pressable>
      {logOutDialog}
    </Screen>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: Spacing.two, paddingVertical: Spacing.two, alignItems: 'center' },
});
