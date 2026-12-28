/** Loads branches.json and branch_scores.json from src/data/ if they exist. */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Branch, BranchScore } from '../data/schemas';
import { fallbackName } from './catalog';

const files = import.meta.glob<unknown>(['../data/branches.json', '../data/branch_scores.json'], { import: 'default' });

export interface BranchData {
  loading: boolean;
  branches: Branch[] | null; // null = file not added or unreadable
  scores: BranchScore[] | null;
  problems: string[];
}

export function checkBranches(raw: unknown): Branch[] | null {
  const ok = Array.isArray(raw) && raw.every((b) => typeof b?.branchId === 'string' && typeof b?.name === 'string');
  return ok ? (raw as Branch[]) : null;
}

/** Scores are expected on a 0 to 5 scale. */
export function checkScores(raw: unknown): BranchScore[] | null {
  const ok =
    Array.isArray(raw) &&
    raw.every(
      (b) =>
        typeof b?.branchId === 'string' &&
        Object.values(b.scores ?? { bad: 1 }).every((e) => {
          const score = (e as { score?: unknown })?.score;
          return typeof score === 'number' && score >= 0 && score <= 5;
        }),
    );
  return ok ? (raw as BranchScore[]) : null;
}

async function load<T>(name: string, check: (raw: unknown) => T | null, problems: string[]) {
  const loader = files[`../data/${name}`];
  if (!loader) return null;
  try {
    const data = check(await loader());
    if (!data) problems.push(`${name} does not match schemas.ts, so it was ignored.`);
    return data;
  } catch {
    problems.push(`${name} could not be read.`);
    return null;
  }
}

const Context = createContext<BranchData>({ loading: true, branches: null, scores: null, problems: [] });

export function BranchDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<BranchData>({ loading: true, branches: null, scores: null, problems: [] });
  useEffect(() => {
    const problems: string[] = [];
    Promise.all([load('branches.json', checkBranches, problems), load('branch_scores.json', checkScores, problems)]).then(
      ([branches, scores]) => setData({ loading: false, branches, scores, problems }),
    );
  }, []);
  return <Context.Provider value={data}>{children}</Context.Provider>;
}

export function useBranchData() {
  const data = useContext(Context);
  const find = (id: string) => data.branches?.find((b) => b.branchId === id);
  return { ...data, find, name: (id: string) => find(id)?.name ?? fallbackName(id) };
}
