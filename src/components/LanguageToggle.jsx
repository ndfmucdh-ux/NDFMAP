import { useLanguage } from '@/context/LanguageContext';

const LANGUAGES = [
  { code: 'es', labelKey: 'language.spanish', short: 'ES' },
  { code: 'en', labelKey: 'language.english', short: 'EN' },
];

export default function LanguageToggle({ variant = 'menu', onPicked }) {
  const { lang, setLang, t } = useLanguage();
  const pick = code => { setLang(code); onPicked?.(code); };

  return (
    <div className={variant === 'cards' ? 'grid gap-2' : 'grid gap-1'} aria-label={t('language.choose')}>
      {LANGUAGES.map(language => {
        const active = lang === language.code;
        return (
          <button key={language.code} type="button" lang={language.code} onClick={() => pick(language.code)} aria-pressed={active} className={`flex min-h-11 w-full items-center justify-between rounded-xl border px-4 py-3 text-left font-body text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-calm-sage ${active ? 'border-calm-sage bg-calm-sand text-calm-ink' : 'border-transparent text-calm-muted hover:bg-calm-sand'}`}>
            <span>{t(language.labelKey)}</span>
            <span className="text-xs font-semibold text-calm-sage">{active ? t('language.active') : language.short}</span>
          </button>
        );
      })}
    </div>
  );
}