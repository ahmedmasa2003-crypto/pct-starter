import { Link } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ApiError } from '@/api/client';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Screen } from '@/components/ui/screen';
import { useAuth } from '@/context/auth-context';
import { Spacing } from '@/constants/theme';
import { useLanguage } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import type { UserRole } from '@/mock/types';

export default function LoginScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { language, setLanguage } = useLanguage();
  const { logIn, logInAsDemo } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleLogIn() {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      await logIn(email, password);
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : t('auth.genericError'));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDemo(role: UserRole) {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      await logInAsDemo(role);
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : t('auth.genericError'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Screen>
      <Pressable
        style={styles.languageToggle}
        onPress={() => setLanguage(language === 'en' ? 'ar' : 'en')}>
        <ThemedText type="smallBold" style={{ color: theme.primary }}>
          {language === 'en' ? 'العربية' : 'English'}
        </ThemedText>
      </Pressable>

      <ThemedView type="primarySurface" style={styles.badge}>
        <SymbolView tintColor={theme.primary} name={{ ios: 'checkmark.seal.fill', android: 'verified', web: 'verified' }} size={32} />
      </ThemedView>

      <ThemedText type="title" style={styles.title}>
        {t('auth.welcomeTitle')}
      </ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.subtitle}>
        {t('auth.welcomeSubtitle')}
      </ThemedText>

      <ThemedView type="backgroundElement" style={styles.form}>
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
        {errorMessage ? (
          <ThemedText type="small" style={styles.errorText}>
            {errorMessage}
          </ThemedText>
        ) : null}
        <Pressable
          disabled={isSubmitting}
          onPress={handleLogIn}
          style={[styles.primaryButton, { backgroundColor: theme.primary }]}>
          <ThemedText style={{ color: theme.onPrimary }} type="smallBold">
            {t('auth.logIn')}
          </ThemedText>
        </Pressable>
      </ThemedView>

      <Link href="/(auth)/register" asChild>
        <Pressable>
          <ThemedText type="linkPrimary">{t('auth.needAccount')}</ThemedText>
        </Pressable>
      </Link>

      <ThemedView style={styles.demoRow}>
        <DemoButton label={t('auth.demoAsStudent')} onPress={() => handleDemo('student')} />
        <DemoButton label={t('auth.demoAsAdmin')} onPress={() => handleDemo('admin')} />
        <DemoButton label={t('auth.demoAsClient')} onPress={() => handleDemo('client')} />
      </ThemedView>
    </Screen>
  );
}

function DemoButton({ label, onPress }: { label: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable onPress={onPress} style={[styles.demoButton, { borderColor: theme.primary }]}>
      <ThemedText type="small" style={{ color: theme.primary }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  languageToggle: { alignSelf: 'flex-end' },
  badge: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  title: { textAlign: 'center' },
  subtitle: { textAlign: 'center' },
  form: { borderRadius: Spacing.three, padding: Spacing.three, gap: Spacing.two, width: '100%', maxWidth: 360, alignSelf: 'center' },
  input: { borderRadius: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, fontSize: 16 },
  primaryButton: { borderRadius: Spacing.two, paddingVertical: Spacing.two, alignItems: 'center' },
  errorText: { textAlign: 'center', color: '#B91C1C' },
  demoRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: Spacing.two },
  demoButton: { borderWidth: 1, borderRadius: Spacing.five, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two },
});
