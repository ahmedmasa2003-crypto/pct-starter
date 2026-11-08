import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ApiError } from '@/api/client';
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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleRegister() {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      await register(fullName, email, password, joinCode || undefined);
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : t('auth.genericError'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Screen backTo="/(auth)" title={t('auth.createAccount')}>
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
        {errorMessage ? (
          <ThemedText type="small" style={styles.errorText}>
            {errorMessage}
          </ThemedText>
        ) : null}
        <Pressable
          disabled={isSubmitting}
          onPress={handleRegister}
          style={[styles.primaryButton, { backgroundColor: theme.primary }]}>
          <ThemedText style={{ color: theme.onPrimary }} type="smallBold">
            {t('auth.createAccount')}
          </ThemedText>
        </Pressable>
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
  errorText: { textAlign: 'center', color: '#B91C1C' },
});
