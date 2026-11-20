import { Link, useLocation } from 'react-router-dom';
import BrandLockup from '@/components/brand/BrandLockup';
import { MAIN_SECTIONS, activeSectionIndex } from '@/data/mainSections';
import { useLanguage } from '@/context/LanguageContext';
import { getTodayVerse } from '@/components/bible/VerseOfTheDay';

/** Veritas-style desktop sidebar: brand on top, the main sections, today's verse at the bottom. */
export default function DesktopSideNav() {
  const { pathname } = useLocation();
  const { t } = useLanguage();
  const active = activeSectionIndex(pathname);
  const verse = getTodayVerse();
  return (
    <nav aria-label={t('nav.main')} className="fixed inset-y-0 left-0 z-40 hidden w-56 flex-col gap-1 overflow-y-auto border-r border-calm-line bg-calm-bg px-3 pb-4 pt-4 lg:flex">
      <div className="mb-3 px-1"><BrandLockup compact /></div>
      {MAIN_SECTIONS.map((s, i) => {
        const Icon = s.icon;
        const on = i === active;
        return (
          <Link key={s.key} to={s.path} aria-current={on ? 'page' : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-xl px-3 transition-colors hover:bg-calm-sand ${on ? 'bg-calm-sage/20' : ''}`}>
            <Icon size={21} strokeWidth={1.7} className={on ? 'text-calm-sage' : 'text-calm-muted'} />
            <span className={`truncate font-cinzel text-[16px] leading-tight ${on ? 'font-bold text-calm-ink' : 'font-medium text-calm-ink/80'}`}>{t(`nav.groups.${s.key}`)}</span>
          </Link>
        );
      })}
      <Link to="/crecer?area=biblia" className="mt-auto block rounded-2xl border border-calm-line bg-calm-sand p-3.5">
        <p className="line-clamp-4 font-display text-[16px] leading-snug text-calm-ink/85">“{verse.text}”</p>
        <p className="mt-2 font-body text-xs font-medium text-calm-accent">{verse.ref}</p>
      </Link>
    </nav>
  );
}