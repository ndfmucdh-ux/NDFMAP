import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const KEY = 'ndfm-theme';
export const applyTheme = (mode) => {
  document.documentElement.classList.remove('theme-day', 'theme-night');
  document.documentElement.classList.add(mode === 'night' ? 'theme-night' : 'theme-day');
};

/** Day (cream) / night (slate) switch, remembered on this device. */
export default function ThemeToggle() {
  const [mode, setMode] = useState(() => localStorage.getItem(KEY) || 'day');
  const toggle = () => {
    const next = mode === 'night' ? 'day' : 'night';
    localStorage.setItem(KEY, next);
    applyTheme(next);
    setMode(next);
  };
  return (
    <button onClick={toggle} aria-label={mode === 'night' ? 'Modo claro' : 'Modo oscuro'} className="flex h-10 w-10 items-center justify-center rounded-full border border-calm-line text-calm-ink hover:text-calm-sage">
      {mode === 'night' ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}