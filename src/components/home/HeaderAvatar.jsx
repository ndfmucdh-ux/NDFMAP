import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Sun, Moon, Monitor, Check, Globe, UserCircle } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { getThemeMode, setThemeMode } from '@/components/home/ThemeToggle';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const THEMES = [
  { mode: 'day', label: 'Claro', Icon: Sun },
  { mode: 'night', label: 'Oscuro', Icon: Moon },
  { mode: 'system', label: 'Sistema', Icon: Monitor },
];
const LANGS = [{ code: 'es', key: 'language.spanish' }, { code: 'en', key: 'language.english' }];
const item = 'flex items-center gap-2 font-body text-sm focus:bg-calm-sand focus:text-calm-ink';

/** Profile avatar in the calm header: opens a menu with profile, theme and language. */
export default function HeaderAvatar() {
  const { user } = useAuth();
  const { t, lang, setLang } = useLanguage();
  const navigate = useNavigate();
  const [mode, setMode] = useState(getThemeMode);
  useEffect(() => {
    const sync = () => setMode(getThemeMode());
    window.addEventListener('ndfm-theme', sync);
    return () => window.removeEventListener('ndfm-theme', sync);
  }, []);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label={t('nav.groups.profile')} className="calm-avatar gold-glow flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-calm-sage bg-calm-sand shadow-md transition-transform hover:scale-105 active:scale-95">
          {user?.avatar_url ? <img src={user.avatar_url} alt="" className="h-full w-full object-cover" /> : <User size={20} strokeWidth={2} className="text-calm-sage" />}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="z-[300] min-w-[12rem] border-calm-line bg-calm-paper text-calm-ink">
        <DropdownMenuItem onSelect={() => navigate('/perfil')} className={item}><UserCircle size={15} />{t('nav.groups.profile')}</DropdownMenuItem>
        <DropdownMenuSeparator className="bg-calm-line" />
        <DropdownMenuLabel className="font-body text-xs font-semibold uppercase tracking-wider text-calm-muted">Tema</DropdownMenuLabel>
        {THEMES.map(({ mode: m, label, Icon }) => (
          <DropdownMenuItem key={m} onSelect={() => setThemeMode(m)} className={item}>
            <Icon size={15} />{label}{mode === m && <Check size={14} className="ml-auto text-calm-sage" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator className="bg-calm-line" />
        <DropdownMenuLabel className="font-body text-xs font-semibold uppercase tracking-wider text-calm-muted">{t('language.label')}</DropdownMenuLabel>
        {LANGS.map(l => (
          <DropdownMenuItem key={l.code} onSelect={() => setLang(l.code)} className={item}>
            <Globe size={15} />{t(l.key)}{lang === l.code && <Check size={14} className="ml-auto text-calm-sage" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}