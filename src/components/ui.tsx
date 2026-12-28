import { Bookmark, BookmarkCheck, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { PairCard } from '../lib/pairs';
import { useSaved } from '../lib/storage';

export function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    try {
      const stored = localStorage.getItem('qunivo.theme');
      if (stored) return stored === 'dark';
    } catch {
      // use the system setting
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <button
      type="button"
      className="btn btn-secondary w-11 justify-center px-0"
      aria-label={label}
      title={label}
      onClick={() => {
        setDark(!dark);
        try {
          localStorage.setItem('qunivo.theme', dark ? 'light' : 'dark');
        } catch {
          // not remembered
        }
      }}
    >
      {dark ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
    </button>
  );
}

export function SaveButton({ list, id, label }: { list: 'branches' | 'programmes'; id: string; label: string }) {
  const { saved, toggle } = useSaved();
  const on = saved[list].includes(id);
  const Icon = on ? BookmarkCheck : Bookmark;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`Shortlist ${label}`}
      title={on ? 'Remove from shortlist' : 'Add to shortlist'}
      className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-navy/30 aria-pressed:bg-navy aria-pressed:text-paper"
      onClick={() => toggle(list, id)}
    >
      <Icon size={18} aria-hidden />
    </button>
  );
}

export function Comparison({ card }: { card: PairCard }) {
  return (
    <aside className="border-l-2 border-gold bg-beige p-4">
      <p className="text-sm font-semibold">Easy to confuse</p>
      <h3>{card.title}</h3>
      <p className="mt-1">{card.why}</p>
      <p className="mt-2">
        <strong>What separates them:</strong> {card.difference}
      </p>
    </aside>
  );
}
