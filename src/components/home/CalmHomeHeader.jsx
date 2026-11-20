import { Link, useLocation } from 'react-router-dom';
import BrandLockup from '@/components/brand/BrandLockup';
import HeaderBackButton from '@/components/home/HeaderBackButton';
import HeaderAvatar from '@/components/home/HeaderAvatar';
import { useLanguage } from '@/context/LanguageContext';
import { MAIN_SECTIONS, activeSectionIndex } from '@/data/mainSections';

/** Calm header: back + logos on the left, the 7 main sections in the middle, avatar on the right. */
export default function CalmHomeHeader() {
  const { pathname } = useLocation();
  const { t } = useLanguage();
  const active = activeSectionIndex(pathname);
  const floating = pathname === '/home';
  return (
    <header className={`calm-header text-calm-ink font-body pt-[env(safe-area-inset-top)] top-0 z-50 ${floating ? 'hero-dark absolute inset-x-0 bg-transparent' : 'sticky bg-calm-bg/90 backdrop-blur-xl'}`}>
      <div className="max-w-6xl mx-auto px-4 md:px-8 lg:px-10 py-2 md:py-3">
        <div className={`flex items-center justify-between gap-2 pb-2 md:pb-3 ${floating ? '' : 'border-b border-calm-line'}`}>
          <div className={`flex min-w-0 items-center gap-1 ${floating ? 'gold-glow rounded-full bg-calm-bg/80 py-1 pl-1 pr-3 shadow-md backdrop-blur-md' : ''}`}>
            <HeaderBackButton />
            <span className="lg:hidden"><BrandLockup compact /></span>
          </div>
          <nav aria-label={t('nav.main')} className={`hidden items-center gap-0.5 ${floating ? 'gold-glow rounded-full bg-calm-bg/80 p-1 shadow-md backdrop-blur-md' : ''}`}>
            {MAIN_SECTIONS.map((s, i) => (
              <Link key={s.key} to={s.path} aria-current={i === active ? 'page' : undefined}
                className={`inline-flex min-h-10 items-center rounded-full px-3.5 font-display text-[17px] font-semibold transition-colors duration-200 ${i === active ? 'bg-calm-sage text-calm-paper' : 'text-calm-ink hover:bg-calm-sand hover:text-calm-sage'}`}>
                {t(`nav.groups.${s.key}`)}
              </Link>
            ))}
          </nav>
          <div className={`header-controls flex shrink-0 items-center gap-1.5 ${floating ? 'gold-glow rounded-full bg-calm-bg/80 p-1 shadow-md backdrop-blur-md' : ''}`}>
            <HeaderAvatar />
          </div>
        </div>
      </div>
    </header>
  );
}