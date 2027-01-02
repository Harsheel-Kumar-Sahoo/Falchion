/** Everything personal stays in this browser's localStorage. */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { EMPTY_PROFILE, type Profile } from './predict';
import type { Choice } from './preferences';
import { completeOrder, DEFAULT_ORDER, type Criterion } from './ranking';
import type { Answers, Mode } from './scoring';
import type { StreamId } from './streams';
import { isValidRank } from './rankLimits';

export interface Saved {
  name: string;          // local profile name
  stream: StreamId | '';
  counsellings: string[]; // ids from COUNSELLINGS for the chosen stream
  signedOut: boolean;    // data is kept, but the app waits at the welcome screen
  quiz: { mode: Mode; index: number; answers: Answers };
  branches: string[];   // shortlisted branchIds
  programmes: string[]; // shortlisted programmeIds
  profile: Profile;     // rank details for the college list
  choices: Choice[];    // preference list, in the student's order
  ranking: Criterion[];  // what matters most, first to last
  onboarded: boolean;    // first-visit steps finished or skipped
  sample: Answers;       // sample quiz answers, for streams other than engineering
  colleges: string[];    // my list for those streams, in order ("institute|course")
  liked: string[];       // shortlisted institutes for those streams
}

const KEY = 'falchion.v1';
const OLD_KEY = 'qunivo.mvp.v1'; // data saved before the rename is carried over
const EMPTY: Saved = { name: '', stream: '', counsellings: [], signedOut: false, quiz: { mode: 'quick', index: 0, answers: {} }, branches: [], programmes: [], profile: EMPTY_PROFILE, choices: [], ranking: DEFAULT_ORDER, onboarded: false, sample: {}, colleges: [], liked: [] };

/** Drops impossible ranks saved by earlier versions. */
const clean = (exam: 'main' | 'advanced', ranks: object = {}) =>
  Object.fromEntries(Object.entries(ranks).filter(([, v]) => isValidRank(exam, v)));

function read(): Saved {
  try {
    const { counselling, ...rest } = JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY) ?? '{}');
    const stored: Saved = { ...EMPTY, ...rest };
    // Profiles saved when only one counselling could be picked
    if (!stored.counsellings.length && counselling) stored.counsellings = [counselling];
    const profile = { ...EMPTY_PROFILE, ...stored.profile };
    return { ...stored, profile: { ...profile, main: clean('main', profile.main), advanced: clean('advanced', profile.advanced) }, ranking: completeOrder(stored.ranking) };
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
    createProfile: (name: string, stream: StreamId, counsellings: string[], profile: Profile) =>
      setSaved((s) => ({ ...s, name, stream, counsellings, profile, signedOut: false, onboarded: false })),
    signIn: () => setSaved((s) => ({ ...s, signedOut: false })),
    signOut: () => setSaved((s) => ({ ...s, signedOut: true })),
    setName: (name: string) => setSaved((s) => ({ ...s, name })),
    setCounsellings: (stream: StreamId, counsellings: string[]) => setSaved((s) => ({ ...s, stream, counsellings })),
    setSample: (sample: Answers) => setSaved((s) => ({ ...s, sample })),
    setColleges: (colleges: string[]) => setSaved((s) => ({ ...s, colleges })),
    setLiked: (liked: string[]) => setSaved((s) => ({ ...s, liked })),
    setQuiz: (quiz: Partial<Saved['quiz']>) => setSaved((s) => ({ ...s, quiz: { ...s.quiz, ...quiz } })),
    setProfile: (profile: Profile) => setSaved((s) => ({ ...s, profile })),
    setChoices: (choices: Choice[]) => setSaved((s) => ({ ...s, choices })),
    setRanking: (ranking: Criterion[]) => setSaved((s) => ({ ...s, ranking })),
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