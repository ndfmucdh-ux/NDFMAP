import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { isLeaderRole } from '@/lib/roles';
import navLinks from '@/data/navLinks';
import CalmNavigationDialog from '@/components/home/CalmNavigationDialog';
import LanguageMenu from '@/components/i18n/LanguageMenu';
import BrandLockup from '@/components/brand/BrandLockup';
import HeaderBackButton from '@/components/home/HeaderBackButton';
import HeaderAvatar from '@/components/home/HeaderAvatar';
import ThemeToggle from '@/components/home/ThemeToggle';
import { useLanguage } from '@/context/LanguageContext';
import { localizeNavigation } from '@/i18n/translations';

/** Calm header: back + logos on the left, desktop nav in the middle, language + avatar on the right. */
export default function CalmHomeHeader() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const { t, lang } = useLanguage();
  const [group, setGroup] = useState(null);
  const links = localizeNavigation(navLinks.filter(link => !link.leaderOnly || isLeaderRole(user)), lang);
  const open = link => setGroup({ ...link, items: link.items?.filter(item => !item.leaderOnly || isLeaderRole(user)) });
  const floating = pathname === '/home';
  return (
    <header className={`calm-header text-calm-ink font-body pt-[env(safe-area-inset-top)] top-0 z-50 ${floating ? 'hero-dark absolute inset-x-0 bg-transparent' : 'sticky bg-calm-bg'}`}>
      <div className="max-w-6xl mx-auto px-4 md:px-8 lg:px-10 py-2 md:py-3">
        <div className={`flex items-center justify-between gap-2 pb-2 md:pb-3 ${floating ? '' : 'border-b border-calm-line'}`}>
          <div className={`flex min-w-0 items-center gap-1 ${floating ? 'rounded-full bg-calm-bg/80 py-1 pl-1 pr-3 shadow-md backdrop-blur-md' : ''}`}>
            <HeaderBackButton />
            <BrandLockup compact />
          </div>
          <nav aria-label={t('nav.main')} className="hidden md:flex items-center gap-1">
            {links.map(link => link.items ? <button key={link.href} onClick={() => open(link)} className="min-h-11 px-3 text-xs font-semibold capitalize text-calm-ink hover:text-calm-sage">{link.label.toLocaleLowerCase(lang)}</button> : <Link key={link.href} to={link.href} className="min-h-11 px-3 inline-flex items-center text-xs font-semibold capitalize text-calm-sage">{link.label.toLocaleLowerCase(lang)}</Link>)}
          </nav>
          <div className={`header-controls flex shrink-0 items-center gap-1.5 ${floating ? 'rounded-full bg-calm-bg/80 p-1 shadow-md backdrop-blur-md' : ''}`}>
            <ThemeToggle />
            <LanguageMenu />
            <HeaderAvatar />
          </div>
        </div>
      </div>
      <CalmNavigationDialog group={group} onClose={() => setGroup(null)} />
    </header>
  );
}