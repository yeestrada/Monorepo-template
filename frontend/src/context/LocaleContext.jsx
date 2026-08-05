import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '@/api/client';

const LocaleContext = createContext(null);
const SUPPORTED = ['en', 'es'];

function getInitialLocale() {
  const stored = localStorage.getItem('locale');
  if (SUPPORTED.includes(stored)) return stored;
  const browser = (navigator.language || 'en').slice(0, 2).toLowerCase();
  return SUPPORTED.includes(browser) ? browser : 'es';
}

export function LocaleProvider({ children }) {
  const [locale, setLocaleState] = useState(getInitialLocale);
  const [translations, setTranslations] = useState({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (nextLocale) => {
    setLoading(true);
    try {
      const { data } = await api.get('/translations', {
        params: { locale: nextLocale },
        headers: { 'X-Locale': nextLocale },
      });
      setTranslations(data.translations || {});
      setLocaleState(data.locale || nextLocale);
      localStorage.setItem('locale', data.locale || nextLocale);
    } catch {
      setTranslations({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(locale);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLocale = useCallback(
    (nextLocale) => {
      if (!SUPPORTED.includes(nextLocale) || nextLocale === locale) return;
      load(nextLocale);
    },
    [load, locale]
  );

  const t = useCallback(
    (key, replace = {}) => {
      let value = translations[key] ?? key;
      Object.entries(replace).forEach(([k, v]) => {
        value = String(value).replaceAll(`:${k}`, String(v));
      });
      return value;
    },
    [translations]
  );

  const value = useMemo(
    () => ({ locale, setLocale, t, translations, loading, supported: SUPPORTED }),
    [locale, setLocale, t, translations, loading]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useTranslations() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useTranslations must be used within LocaleProvider');
  return ctx;
}
