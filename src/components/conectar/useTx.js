import { useLanguage } from '@/context/LanguageContext';

/** Returns tx(es, en) — picks the copy for the active language. */
export default function useTx() {
  const { lang } = useLanguage();
  return (es, en) => (lang === 'en' ? en : es);
}