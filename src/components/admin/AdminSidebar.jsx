import { Link, useLocation } from "react-router-dom";
import { Shield, ChevronLeft } from 'lucide-react';
import { ADMIN_NAVIGATION } from '@/components/admin/adminNavigation';
import { useLanguage } from '@/context/LanguageContext';

export default function AdminSidebar({ collapsed, onToggle, links = ADMIN_NAVIGATION }) {
  const { lang } = useLanguage();
  const location = useLocation();
  const currentPath = location.pathname + location.search;

  return (
    <aside className={`${collapsed ? 'w-[68px]' : 'w-[224px]'} sticky top-0 h-screen bg-calm-paper text-calm-ink border-r border-calm-line flex flex-col transition-[width] duration-200 motion-reduce:transition-none shrink-0 hidden md:flex`}>
      <div className="p-4 flex items-center justify-between border-b border-white/10">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <Shield size={20} className="text-ndfm-gold" />
            <span className="font-sans text-[13px] font-black text-ndfm-gold tracking-wider">ADMIN</span>
          </div>
        )}
        <button onClick={onToggle} aria-label={lang === 'en' ? (collapsed ? 'Expand navigation' : 'Collapse navigation') : (collapsed ? 'Expandir navegación' : 'Contraer navegación')} aria-expanded={!collapsed} className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg hover:bg-calm-sand text-calm-muted hover:text-calm-ink transition-colors">
          <ChevronLeft size={16} className={`transition-transform ${collapsed ? "rotate-180" : ""}`} />
        </button>
      </div>
      <nav aria-label={lang === 'en' ? 'Administration' : 'Administración'} className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
        {links.map(link => {
          const Icon = link.icon;
          const isActive = currentPath === link.href || (link.href === "/admin/centro" && location.pathname === "/admin/centro" && !location.search);
          return (
            <Link
              key={link.href}
              to={link.href}
              aria-current={isActive ? 'page' : undefined}
              aria-label={lang === 'en' ? link.labelEn : link.label}
              title={collapsed ? (lang === 'en' ? link.labelEn : link.label) : undefined}
              className={`flex min-h-11 items-center gap-3 px-3 py-2 rounded-xl font-body text-[13px] font-medium transition-colors ${isActive ? 'bg-calm-sand text-calm-ink border border-calm-line' : 'text-calm-muted hover:text-calm-ink hover:bg-calm-sand border border-transparent'}`}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span className="min-w-0 break-normal leading-snug">{lang === 'en' ? link.labelEn : link.label}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}