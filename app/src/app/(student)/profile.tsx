import { useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/primitives';
import { useLogOutConfirm } from '@/components/ui/confirm-dialog';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useLanguage } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import { updateProfile } from '@/mock/api';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { user, updateUser } = useAuth();
  const { askToLogOut, logOutDialog } = useLogOutConfirm();
  const { language, setLanguage } = useLanguage();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [isSaving, setIsSaving] = useState(false);

  if (!user) {
    return <Screen />;
  }

  async function handleSave() {
    if (!user) return;
    setIsSaving(true);
    try {
      const updated = await updateProfile(user, { fullName, bio });
      updateUser(updated);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Screen title={t('profile.title')}>
      <Card>
        <TextInput
          value={fullName}
          onChangeText={setFullName}
          placeholder={t('auth.fullName')}
          placeholderTextColor={theme.textSecondary}
          style={[styles.input, { color: theme.text }]}
        />
        <TextInput
          value={bio}
          onChangeText={setBio}
          placeholder={t('profile.bio')}
          placeholderTextColor={theme.textSecondary}
          multiline
          style={[styles.input, styles.multiline, { color: theme.text }]}
        />
        <Pressable
          disabled={isSaving}
          onPress={handleSave}
          style={[styles.button, { backgroundColor: theme.primary }]}>
          <ThemedText style={{ color: theme.onPrimary }} type="smallBold">
            {t('common.save')}
          </ThemedText>
        </Pressable>
      </Card>

      <Card>
        <ThemedText type="smallBold">{t('common.language')}</ThemedText>
        <Pressable
          onPress={() => setLanguage(language === 'en' ? 'ar' : 'en')}
          style={[styles.button, { backgroundColor: theme.backgroundSelected }]}>
          <ThemedText type="smallBold">{language === 'en' ? 'العربية' : 'English'}</ThemedText>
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
  input: { borderRadius: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, fontSize: 16 },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  button: { borderRadius: Spacing.two, paddingVertical: Spacing.two, alignItems: 'center' },
});
