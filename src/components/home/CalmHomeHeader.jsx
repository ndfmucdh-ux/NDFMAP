import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Search, Bell, Globe } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { isLeaderRole } from '@/lib/roles';
import navLinks from '@/data/navLinks';
import { visibleNavigation } from '@/components/navigation/navigationVisibility';
import CalmNavigationDialog from '@/components/home/CalmNavigationDialog';
import LanguageToggle from '@/components/LanguageToggle';
import BrandLockup from '@/components/brand/BrandLockup';

export default function CalmHomeHeader({ onSearch, unreadCount }) {
  const { user } = useAuth();
  const [group, setGroup] = useState(null);
  const [language, setLanguage] = useState(false);
  const links = navLinks.filter(link => !link.leaderOnly || isLeaderRole(user));
  const open = link => setGroup({ ...link, items: link.items?.filter(item => !item.leaderOnly || isLeaderRole(user)) });
  const menuItems = [{ label: 'Inicio', href: '/home' }, { label: 'Crecer', href: '/devocionales' }, { label: 'Conectar', href: '/comunidad' }, { label: 'Ministerios', href: '/ministerios-hub' }, { label: 'Vivir', href: '/calendario' }, { label: 'Sembrar', href: '/donaciones' }, { label: 'Primeros pasos', href: '/primeros-pasos-hub' }, { label: 'Mi perfil', href: '/perfil' }, ...(isLeaderRole(user) ? [{ label: 'Líderes', href: '/leaders-dashboard' }] : [])];
  return (
    <header className="bg-calm-bg text-calm-ink font-body pt-[env(safe-area-inset-top)] sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 lg:px-10 py-2.5 lg:py-3">
        <div className="flex items-center justify-between gap-2 border-b border-calm-line pb-2.5 lg:pb-3">
          <BrandLockup compact />
          <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-1">
            {links.map(link => link.items ? <button key={link.label} onClick={() => open(link)} className="min-h-11 px-3 text-xs capitalize hover:text-calm-sage">{link.label.toLocaleLowerCase('es')}</button> : <Link key={link.label} to={link.href} className="min-h-11 px-3 inline-flex items-center text-xs capitalize text-calm-sage">{link.label.toLocaleLowerCase('es')}</Link>)}
          </nav>
          <div className="flex items-center gap-1">
            <button onClick={onSearch} aria-label="Buscar" className="w-11 h-11 flex items-center justify-center"><Search size={19} strokeWidth={1.5} /></button>
            <Link to="/notificaciones" aria-label={`Notificaciones${unreadCount ? ` (${unreadCount} sin leer)` : ''}`} className="hidden sm:flex relative w-11 h-11 items-center justify-center"><Bell size={19} strokeWidth={1.5} />{!!unreadCount && <span className="absolute right-2 top-2 w-2 h-2 rounded-full bg-calm-sage" />}</Link>
            <div className="relative hidden lg:block"><button onClick={() => setLanguage(!language)} aria-label="Cambiar idioma" aria-expanded={language} className="w-11 h-11 flex items-center justify-center"><Globe size={18} strokeWidth={1.5} /></button>{language && <div className="absolute top-full right-0 z-50 bg-ndfm-surface p-2 rounded-xl"><LanguageToggle onPicked={() => setLanguage(false)} /></div>}</div>
            <button onClick={() => setGroup({ label: 'Tu comunidad', items: visibleNavigation(menuItems) })} aria-label="Abrir menú" className="lg:hidden w-11 h-11 flex items-center justify-center"><Menu size={21} strokeWidth={1.5} /></button>
          </div>
        </div>
      </div>
      <CalmNavigationDialog group={group} onClose={() => setGroup(null)} />
    </header>
  );
}