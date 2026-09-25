import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback } from 'react';
import { I18nManager, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';

import type { AppLanguage } from '@/i18n';
import { LANGUAGE_STORAGE_KEY } from '@/i18n';

// Declared loosely because this file only runs its `document` branch on web,
// where the DOM lib is present; avoids pulling the DOM lib into the whole app.
declare const document: { documentElement: { dir: string; lang: string } } | undefined;

export function useLanguage() {
  const { i18n } = useTranslation();
  const language = (i18n.language as AppLanguage) ?? 'en';
  const isRTL = language === 'ar';

  const setLanguage = useCallback(
    async (next: AppLanguage) => {
      const nextIsRTL = next === 'ar';
      await i18n.changeLanguage(next);
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, next);

      if (I18nManager.isRTL !== nextIsRTL) {
        I18nManager.allowRTL(true);
        I18nManager.forceRTL(nextIsRTL);
        // On native, a full layout mirror only takes effect after the app
        // reloads (a well-known Yoga/RN limitation). On web there is no such
        // limitation — the change above re-renders immediately.
      }

      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        document.documentElement.dir = nextIsRTL ? 'rtl' : 'ltr';
        document.documentElement.lang = next;
      }
    },
    [i18n],
  );

  return { language, isRTL, setLanguage };
}
