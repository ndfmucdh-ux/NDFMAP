import { useEffect, useState } from 'react';
import { Moon, Sun, Monitor, Check } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const KEY = 'ndfm-theme';
// Solid page colour per theme: the iOS web view paints this behind the page during
// swipe-back, so it must match the theme instead of falling back to white/black.
const SURFACE = { night: '#1C1A18', day: '#F8F5F0' };
const LANDING_SURFACE = '#171411';
const systemIsDark = () => !!window.matchMedia?.('(prefers-color-scheme: dark)').matches;

/** Saved choice: 'day' | 'night' | 'system' (default). */
export const getThemeMode = () => {
  const saved = localStorage.getItem(KEY);
  return saved === 'day' || saved === 'night' ? saved : 'system';
};
/** Resolved theme ('day' | 'night'): an explicit choice wins, system follows the device. */
export const initialTheme = () => {
  const mode = getThemeMode();
  return mode === 'system' ? (systemIsDark() ? 'night' : 'day') : mode;
};

export const applyTheme = (mode) => {
  const night = mode === 'night';
  const html = document.documentElement;
  const surface = window.location.pathname === '/' ? LANDING_SURFACE : SURFACE[night ? 'night' : 'day'];
  html.classList.remove('theme-day', 'theme-night');
  html.classList.add(night ? 'theme-night' : 'theme-day');
  html.setAttribute('data-theme', night ? 'dark' : 'light');
  html.setAttribute('data-theme-mode', getThemeMode());
  html.style.setProperty('--app-bg', surface);
  html.style.backgroundColor = surface;
  html.style.colorScheme = night ? 'dark' : 'light';
  if (document.body) document.body.style.backgroundColor = html.style.backgroundColor;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', html.style.backgroundColor);
  // iOS shell: tell the native web view the exact page colour so the swipe-back layer matches it.
  window.webkit?.messageHandlers?.themeBg?.postMessage(surface);
};

/** Save a mode ('day' | 'night' | 'system') and apply it everywhere. */
export const setThemeMode = (mode) => {
  const html = document.documentElement;
  html.classList.add('theme-transition');
  clearTimeout(window.__ndfmThemeFade);
  window.__ndfmThemeFade = setTimeout(() => html.classList.remove('theme-transition'), 300);
  if (mode === 'system') localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, mode);
  applyTheme(initialTheme());
  window.dispatchEvent(new Event('ndfm-theme'));
};

// While in "system" mode, follow the device when its setting changes.
if (typeof window !== 'undefined' && window.matchMedia && !window.__ndfmThemeWatch) {
  window.__ndfmThemeWatch = true;
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (getThemeMode() === 'system') { applyTheme(initialTheme()); window.dispatchEvent(new Event('ndfm-theme')); }
  });
}

const OPTIONS = [
  { mode: 'day', label: 'Claro', Icon: Sun },
  { mode: 'night', label: 'Oscuro', Icon: Moon },
  { mode: 'system', label: 'Sistema', Icon: Monitor },
];

/** Light / Dark / System switch, remembered on this device. */
export default function ThemeToggle() {
  const [mode, setMode] = useState(getThemeMode);
  useEffect(() => {
    const sync = () => setMode(getThemeMode());
    window.addEventListener('ndfm-theme', sync);
    return () => window.removeEventListener('ndfm-theme', sync);
  }, []);
  const Current = OPTIONS.find(o => o.mode === mode).Icon;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label={`Tema: ${OPTIONS.find(o => o.mode === mode).label}`} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-calm-line bg-calm-paper/70 text-calm-ink hover:text-calm-sage">
          <Current size={17} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[10rem] border-calm-line bg-calm-paper text-calm-ink">
        {OPTIONS.map(({ mode: m, label, Icon }) => (
          <DropdownMenuItem key={m} onSelect={() => setThemeMode(m)} className="flex items-center gap-2 font-body text-sm focus:bg-calm-sand focus:text-calm-ink">
            <Icon size={15} />{label}{mode === m && <Check size={14} className="ml-auto text-calm-sage" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}