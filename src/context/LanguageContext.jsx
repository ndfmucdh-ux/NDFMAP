import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { translations } from '@/i18n/translations';

const STORAGE_KEY = 'ndfm_lang';
const LanguageContext = createContext(null);

const resolve = (source, key) => key.split('.').reduce((value, part) => value?.[part], source);
const interpolate = (value, variables) => Object.entries(variables || {}).reduce((text, [key, replacement]) => text.replaceAll(`{{${key}}}`, String(replacement)), value);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'es');

  const setLang = useCallback(next => {
    const locale = next === 'en' ? 'en' : 'es';
    localStorage.setItem(STORAGE_KEY, locale);
    setLangState(locale);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(() => {
    const t = (key, variables) => interpolate(resolve(translations[lang], key) ?? resolve(translations.es, key) ?? key, variables);
    const locale = lang === 'en' ? 'en-US' : 'es-US';
    return {
      lang,
      locale,
      setLang,
      translating: false,
      t,
      formatDate: (input, options) => new Intl.DateTimeFormat(locale, options).format(new Date(input)),
      formatNumber: (input, options) => new Intl.NumberFormat(locale, options).format(input),
      getLocalizedField: (record, field) => record?.[`${field}_${lang}`] || record?.[field] || '',
    };
  }, [lang, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};