import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const KEY = 'ndfm-theme';
export const applyTheme = (mode) => {
  document.documentElement.classList.remove('theme-day', 'theme-night');
  document.documentElement.classList.add(mode === 'night' ? 'theme-night' : 'theme-day');
};
/** Saved choice wins; otherwise follow the device's dark-mode setting. */
export const initialTheme = () =>
  localStorage.getItem(KEY) || (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'night' : 'day');

/** Day (cream) / night (slate) switch, remembered on this device. */
export default function ThemeToggle() {
  const [mode, setMode] = useState(initialTheme);
  useEffect(() => {
    const sync = () => setMode(initialTheme());
    window.addEventListener('ndfm-theme', sync);
    return () => window.removeEventListener('ndfm-theme', sync);
  }, []);
  const toggle = () => {
    const next = mode === 'night' ? 'day' : 'night';
    localStorage.setItem(KEY, next);
    applyTheme(next);
    window.dispatchEvent(new Event('ndfm-theme'));
  };
  return (
    <button type="button" onClick={toggle} aria-label={mode === 'night' ? 'Modo claro' : 'Modo oscuro'} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-calm-line bg-calm-paper/70 text-calm-ink hover:text-calm-sage">
      {mode === 'night' ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}