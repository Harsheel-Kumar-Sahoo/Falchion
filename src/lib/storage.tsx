/** Everything personal stays in this browser's localStorage. */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { EMPTY_PROFILE, type Profile } from './predict';
import type { Choice } from './preferences';
import { completeOrder, DEFAULT_ORDER, type Criterion, type InstituteType } from './ranking';
import type { Answers, Mode } from './scoring';
import type { StreamId } from './streams';

export interface Saved {
  name: string;          // local profile name
  stream: StreamId | '';
  quiz: { mode: Mode; index: number; answers: Answers };
  branches: string[];   // shortlisted branchIds
  programmes: string[]; // shortlisted programmeIds
  profile: Profile;     // rank details for the college list
  choices: Choice[];    // preference list, in the student's order
  ranking: Criterion[];  // what matters most, first to last
  onboarded: boolean;    // first-visit steps finished or skipped
  instituteType: InstituteType | ''; // preferred type, if any
}

const KEY = 'falchion.v1';
const OLD_KEY = 'qunivo.mvp.v1'; // data saved before the rename is carried over
const EMPTY: Saved = { name: '', stream: '', quiz: { mode: 'quick', index: 0, answers: {} }, branches: [], programmes: [], profile: EMPTY_PROFILE, choices: [], ranking: DEFAULT_ORDER, onboarded: false, instituteType: '' };

function read(): Saved {
  try {
    const stored: Saved = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY) ?? '{}') };
    return { ...stored, ranking: completeOrder(stored.ranking) };
  } catch {
    return EMPTY;
  }
}

function useSavedState() {
  const [saved, setSaved] = useState(read);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(saved));
      localStorage.removeItem(OLD_KEY);
    } catch {
      // storage blocked: the app still works until the tab closes
    }
  }, [saved]);

  return {
    saved,
    createProfile: (name: string, stream: StreamId) => setSaved((s) => ({ ...s, name, stream })),
    setName: (name: string) => setSaved((s) => ({ ...s, name })),
    setStream: (stream: StreamId) => setSaved((s) => ({ ...s, stream })),
    setQuiz: (quiz: Partial<Saved['quiz']>) => setSaved((s) => ({ ...s, quiz: { ...s.quiz, ...quiz } })),
    setProfile: (profile: Profile) => setSaved((s) => ({ ...s, profile })),
    setChoices: (choices: Choice[]) => setSaved((s) => ({ ...s, choices })),
    setRanking: (ranking: Criterion[]) => setSaved((s) => ({ ...s, ranking })),
    setInstituteType: (instituteType: Saved['instituteType']) => setSaved((s) => ({ ...s, instituteType })),
    setOnboarded: (onboarded: boolean) => setSaved((s) => ({ ...s, onboarded })),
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