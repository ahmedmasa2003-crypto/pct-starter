import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';

import { CertificateCard } from '@/components/certificate/certificate-card';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { verifyCertificate } from '@/mock/api';
import type { Certificate } from '@/mock/types';

// Type the code printed on a PCT certificate and see whether it is real,
// plus the name, course and date it was issued for.
// Used by the admin and client ("Verify certificate" in their menus) and by
// the public /verify page. A ?code=PCT-XXXXX-XXXXX link fills it in and
// checks it straight away.
type Result = { kind: 'valid'; certificate: Certificate } | { kind: 'invalid' } | null;

// backTo: show a Back button (the public page); menu pages leave it out.
export function VerifyCertificateScreen({ backTo }: { backTo?: string }) {
  const params = useLocalSearchParams<{ code?: string }>();
  const { t } = useTranslation();
  const theme = useTheme();
  const [code, setCode] = useState(typeof params.code === 'string' ? params.code : '');
  const [result, setResult] = useState<Result>(null);
  const [isBusy, setIsBusy] = useState(false);

  async function check(value: string) {
    if (!value.trim()) return;
    setIsBusy(true);
    try {
      const certificate = await verifyCertificate(value);
      setResult(certificate ? { kind: 'valid', certificate } : { kind: 'invalid' });
    } finally {
      setIsBusy(false);
    }
  }

  // A link with ?code=... is checked straight away (the result is set only
  // when the answer arrives, and ignored if the page was left meanwhile).
  useEffect(() => {
    if (typeof params.code !== 'string' || !params.code) return undefined;
    let active = true;
    verifyCertificate(params.code).then((certificate) => {
      if (active) setResult(certificate ? { kind: 'valid', certificate } : { kind: 'invalid' });
    });
    return () => {
      active = false;
    };
  }, [params.code]);

  return (
    <Screen backTo={backTo} title={t('verify.title')}>
      <ThemedText themeColor="textSecondary">{t('verify.hint')}</ThemedText>

      <Card>
        <TextInput
          value={code}
          onChangeText={(value) => {
            setCode(value);
            setResult(null);
          }}
          onSubmitEditing={() => check(code)}
          placeholder="PCT-XXXXX-XXXXX"
          accessibilityLabel={t('verify.codeLabel')}
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="characters"
          autoCorrect={false}
          style={[styles.input, { color: theme.text, backgroundColor: theme.background }]}
        />
        <Pressable
          disabled={isBusy || !code.trim()}
          onPress={() => check(code)}
          accessibilityRole="button"
          style={[styles.button, { backgroundColor: theme.primary, opacity: isBusy || !code.trim() ? 0.5 : 1 }]}>
          <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
            {t('verify.check')}
          </ThemedText>
        </Pressable>
      </Card>

      {result?.kind === 'valid' ? (
        <>
          <Card>
            <ThemedText type="smallBold" style={{ color: theme.primary }} accessibilityLiveRegion="polite">
              ✓ {t('verify.valid')}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {t('verify.validHint')}
            </ThemedText>
          </Card>
          <CertificateCard certificate={result.certificate} />
        </>
      ) : null}

      {result?.kind === 'invalid' ? (
        <Card>
          <ThemedText type="smallBold" accessibilityLiveRegion="polite">
            ✗ {t('verify.invalid')}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {t('verify.invalidHint')}
          </ThemedText>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 18,
    letterSpacing: 1,
  },
  button: { borderRadius: Spacing.two, paddingVertical: Spacing.two, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
});
