/** Everything personal stays in this browser's localStorage. */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Answers, Mode } from './scoring';

export interface Saved {
  quiz: { mode: Mode; index: number; answers: Answers };
  branches: string[];   // shortlisted branchIds
  programmes: string[]; // shortlisted programmeIds
}

const KEY = 'qunivo.mvp.v1';
const EMPTY: Saved = { quiz: { mode: 'quick', index: 0, answers: {} }, branches: [], programmes: [] };

function read(): Saved {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return EMPTY;
  }
}

function useSavedState() {
  const [saved, setSaved] = useState(read);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(saved));
    } catch {
      // storage blocked: the app still works until the tab closes
    }
  }, [saved]);

  return {
    saved,
    setQuiz: (quiz: Partial<Saved['quiz']>) => setSaved((s) => ({ ...s, quiz: { ...s.quiz, ...quiz } })),
    toggle: (list: 'branches' | 'programmes', id: string) =>
      setSaved((s) => ({
        ...s,
        [list]: s[list].includes(id) ? s[list].filter((x) => x !== id) : [...s[list], id],
      })),
    clear: () => setSaved(EMPTY),
  };
}

const Context = createContext<ReturnType<typeof useSavedState> | null>(null);

export function SavedProvider({ children }: { children: ReactNode }) {
  return <Context.Provider value={useSavedState()}>{children}</Context.Provider>;
}

export const useSaved = () => useContext(Context)!;
