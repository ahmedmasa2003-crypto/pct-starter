import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import ar from './locales/ar.json';
import en from './locales/en.json';

export const LANGUAGE_STORAGE_KEY = 'pct_language';
export type AppLanguage = 'en' | 'ar';

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ar: { translation: ar },
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

// Swaps in the language the user picked last time, once AsyncStorage resolves.
// The synchronous default above ('en') means the first frame never blocks on this.
AsyncStorage.getItem(LANGUAGE_STORAGE_KEY)
  .then((saved) => {
    if (saved === 'en' || saved === 'ar') {
      return i18n.changeLanguage(saved);
    }
    return undefined;
  })
  .catch(() => undefined);

export default i18n;
