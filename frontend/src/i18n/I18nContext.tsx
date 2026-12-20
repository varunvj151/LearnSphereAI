import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { getTranslation, type Locale, type TranslationKey } from './translations';

const LOCALE_KEY = 'ls_locale_v1';

function readStoredLocale(): Locale {
  try {
    const val = localStorage.getItem(LOCALE_KEY);
    return val === 'ta' ? 'ta' : 'en';
  } catch {
    return 'en';
  }
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: 'en',
  setLocale: () => {},
  t: (key) => getTranslation('en', key),
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => readStoredLocale());

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_KEY, next);
    } catch {
      // Ignore storage failures
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const t = useCallback((key: TranslationKey) => getTranslation(locale, key), [locale]);

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
