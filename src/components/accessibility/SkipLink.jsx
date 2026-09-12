import { useLanguage } from '@/context/LanguageContext';

export default function SkipLink() {
  const { t } = useLanguage();
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ndfm-gold focus:px-5 focus:py-3 focus:font-sans focus:text-sm focus:font-bold focus:text-ndfm-dark focus:shadow-gold focus:outline-none focus:ring-2 focus:ring-white"
    >
      {t('a11y.skipToContent')}
    </a>
  );
}