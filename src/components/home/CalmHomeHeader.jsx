import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Search, Bell } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { isLeaderRole } from '@/lib/roles';
import navLinks from '@/data/navLinks';
import { visibleNavigation } from '@/components/navigation/navigationVisibility';
import CalmNavigationDialog from '@/components/home/CalmNavigationDialog';
import LanguageMenu from '@/components/i18n/LanguageMenu';
import BrandLockup from '@/components/brand/BrandLockup';
import { useLanguage } from '@/context/LanguageContext';
import { localizeNavigation } from '@/i18n/translations';

export default function CalmHomeHeader({ onSearch, unreadCount }) {
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const [group, setGroup] = useState(null);
  const links = localizeNavigation(navLinks.filter(link => !link.leaderOnly || isLeaderRole(user)), lang);
  const open = link => setGroup({ ...link, items: link.items?.filter(item => !item.leaderOnly || isLeaderRole(user)) });
  const menuItems = [{ label: t('nav.groups.home'), href: '/home' }, { label: t('nav.groups.grow'), href: '/devocionales' }, { label: t('nav.groups.connect'), href: '/comunidad' }, { label: t('nav.groups.ministries'), href: '/ministerios-hub' }, { label: t('nav.groups.live'), href: '/calendario' }, { label: t('nav.groups.give'), href: '/donaciones' }, { label: t('nav.groups.firstSteps'), href: '/primeros-pasos-hub' }, { label: t('nav.groups.profile'), href: '/perfil' }, ...(isLeaderRole(user) ? [{ label: t('nav.groups.leaders'), href: '/leaders-dashboard' }] : [])];
  return (
    <header className="bg-calm-bg text-calm-ink font-body pt-[env(safe-area-inset-top)] sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 lg:px-10 py-2.5 lg:py-3">
        <div className="flex items-center justify-between gap-2 border-b border-calm-line pb-2.5 lg:pb-3">
          <BrandLockup compact />
          <nav aria-label={t('nav.main')} className="hidden lg:flex items-center gap-1">
            {links.map(link => link.items ? <button key={link.href} onClick={() => open(link)} className="min-h-11 px-3 text-xs capitalize hover:text-calm-sage">{link.label.toLocaleLowerCase(lang)}</button> : <Link key={link.href} to={link.href} className="min-h-11 px-3 inline-flex items-center text-xs capitalize text-calm-sage">{link.label.toLocaleLowerCase(lang)}</Link>)}
          </nav>
          <div className="flex items-center gap-1">
            <button onClick={onSearch} aria-label={t('nav.search')} className="w-11 h-11 flex items-center justify-center"><Search size={19} strokeWidth={1.5} /></button>
            <Link to="/notificaciones" aria-label={`${t('nav.notifications')}${unreadCount ? ` (${unreadCount})` : ''}`} className="hidden sm:flex relative w-11 h-11 items-center justify-center"><Bell size={19} strokeWidth={1.5} />{!!unreadCount && <span className="absolute right-2 top-2 w-2 h-2 rounded-full bg-calm-sage" />}</Link>
            <LanguageMenu />
            <button onClick={() => setGroup({ label: t('nav.groups.connect'), items: visibleNavigation(menuItems) })} aria-label={t('nav.open')} className="lg:hidden w-11 h-11 flex items-center justify-center"><Menu size={21} strokeWidth={1.5} /></button>
          </div>
        </div>
      </div>
      <CalmNavigationDialog group={group} onClose={() => setGroup(null)} />
    </header>
  );
}