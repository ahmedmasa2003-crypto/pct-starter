import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';

export default function RegisterScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleRegister() {
    setIsSubmitting(true);
    try {
      await register(fullName, email, password, joinCode || undefined);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Screen title={t('auth.createAccount')}>
      <ThemedView type="backgroundElement" style={styles.form}>
        <TextInput
          value={fullName}
          onChangeText={setFullName}
          placeholder={t('auth.fullName')}
          placeholderTextColor={theme.textSecondary}
          style={[styles.input, { color: theme.text }]}
        />
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder={t('auth.email')}
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="none"
          keyboardType="email-address"
          style={[styles.input, { color: theme.text }]}
        />
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder={t('auth.password')}
          placeholderTextColor={theme.textSecondary}
          secureTextEntry
          style={[styles.input, { color: theme.text }]}
        />
        <TextInput
          value={joinCode}
          onChangeText={setJoinCode}
          placeholder={t('auth.institutionJoinCode')}
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="characters"
          style={[styles.input, { color: theme.text }]}
        />
        <Pressable
          disabled={isSubmitting}
          onPress={handleRegister}
          style={[styles.primaryButton, { backgroundColor: theme.primary }]}>
          <ThemedText style={{ color: theme.onPrimary }} type="smallBold">
            {t('auth.createAccount')}
          </ThemedText>
        </Pressable>
        <ThemedText type="small" themeColor="textSecondary" style={styles.demoHint}>
          {t('auth.demoHint')}
        </ThemedText>
      </ThemedView>

      <Link href="/(auth)" asChild>
        <Pressable>
          <ThemedText type="linkPrimary">{t('auth.haveAccount')}</ThemedText>
        </Pressable>
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { borderRadius: Spacing.three, padding: Spacing.three, gap: Spacing.two, width: '100%', maxWidth: 360, alignSelf: 'center' },
  input: { borderRadius: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, fontSize: 16 },
  primaryButton: { borderRadius: Spacing.two, paddingVertical: Spacing.two, alignItems: 'center' },
  demoHint: { textAlign: 'center' },
});
