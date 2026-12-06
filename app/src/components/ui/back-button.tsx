import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { BackHandler, Platform, Pressable, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Works out where "Back" should go for a detail page.
// A screen that links to a detail page can pass its own path as ?back=...
// (e.g. a roadmap linking to a certification), so Back returns there.
// Without it, Back goes to `fallback` (the list the page belongs to).
// Only paths inside the same area as the fallback are accepted — e.g. a
// student page can only send you to another student page — so a
// hand-edited link can never send someone somewhere unexpected.
export function useBackTarget(fallback: string): string {
  const { back } = useLocalSearchParams<{ back?: string }>();
  const area = fallback.match(/^\/\([a-z]+\)/)?.[0] ?? fallback;
  return typeof back === 'string' && back.startsWith(area) ? back : fallback;
}

interface BackButtonProps {
  // Where to go. Usually from useBackTarget(); Screen does this for you.
  to: string;
}

// A visible "‹ Back" link at the top of detail pages. On Android it also
// takes over the phone's own back button/gesture, which otherwise would
// leave the app instead of returning to the previous page.
export function BackButton({ to }: BackButtonProps) {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const isRtl = i18n.dir() === 'rtl';

  const goBack = useCallback(() => {
    router.navigate(to as Href);
  }, [router, to]);

  // Active only while this page is mounted (each page is unmounted when
  // you leave it), so it never hijacks the back button on other pages.
  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      goBack();
      return true; // "handled" — don't also close the app
    });
    return () => subscription.remove();
  }, [goBack]);

  return (
    <Pressable
      onPress={goBack}
      accessibilityRole="button"
      accessibilityLabel={t('common.back')}
      hitSlop={8}
      style={[styles.button, { backgroundColor: theme.backgroundElement }]}>
      {/* The arrow points the other way in Arabic, because "back" is to the right. */}
      <ThemedText type="smallBold" style={{ color: theme.primary }}>
        {isRtl ? '›' : '‹'}
      </ThemedText>
      <ThemedText type="smallBold" style={{ color: theme.primary }}>
        {t('common.back')}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // A rounded pill in the app's own surface colour, like the cards and chips.
  button: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    minHeight: 40,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.five,
  },
});
