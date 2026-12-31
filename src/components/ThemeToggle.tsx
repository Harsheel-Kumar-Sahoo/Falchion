import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { en } from '../i18n/en';

const KEY = 'falchion.theme';

function initialDark() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved === 'dark';
  } catch {
    // fall through to the system setting
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export default function ThemeToggle() {
  const [dark, setDark] = useState(initialDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  function toggle() {
    setDark(!dark);
    try {
      localStorage.setItem(KEY, dark ? 'light' : 'dark');
    } catch {
      // the choice just will not be remembered
    }
  }

  const label = dark ? en.theme.toLight : en.theme.toDark;
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className="btn btn-secondary w-11 justify-center px-0">
      {dark ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
    </button>
  );
}