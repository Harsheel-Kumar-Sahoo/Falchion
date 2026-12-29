/** Rules for the student's preference list. No React here, so it is easy to test. */
import type { BandId } from '../config/prediction';
import { isAdvancedInstitute, type Option } from './predict';

export type InstituteKind = 'IIT or IISc' | 'NIT' | 'IIIT' | 'Other';
export const KINDS: InstituteKind[] = ['IIT or IISc', 'NIT', 'IIIT', 'Other'];

export type Criterion = 'quiz' | 'type' | 'rank';
export const CRITERIA: Record<Criterion, string> = {
  quiz: 'Branch match from my quiz',
  type: 'My preferred type of institute',
  rank: 'Closing rank (most competitive first)',
};

export interface Priorities {
  first: Criterion;
  second: Criterion;
  kind: InstituteKind;
}

/** A copy of what was shown when the student added it. */
export interface Choice {
  id: string;
  institute: string;
  programme: string;
  counselling: 'JoSAA' | 'CSAB';
  branchId: string;
  band: BandId;
  median: number;
  seat: string;
  quota: string;
}

export const choiceId = (o: Pick<Option, 'counselling' | 'institute' | 'programme'>) =>
  `${o.counselling}|${o.institute}|${o.programme}`;

export function kindOf(institute: string): InstituteKind {
  if (isAdvancedInstitute(institute)) return 'IIT or IISc';
  if (/National Institute of Technology/i.test(institute)) return 'NIT';
  if (/Institute of Information Technology|\bIIIT/i.test(institute)) return 'IIIT';
  return 'Other';
}

/** Lower value = higher in the list. */
function value(c: Choice, by: Criterion, p: Priorities, quizBranches: string[]) {
  if (by === 'rank') return c.median;
  if (by === 'type') return kindOf(c.institute) === p.kind ? 0 : 1;
  const at = quizBranches.indexOf(c.branchId);
  return at < 0 ? quizBranches.length : at;
}

export function suggestOrder(list: Choice[], p: Priorities, quizBranches: string[]) {
  const order: Criterion[] = [...new Set<Criterion>([p.first, p.second, 'quiz', 'type', 'rank'])];
  return [...list].sort((a, b) => {
    for (const by of order) {
      const difference = value(a, by, p, quizBranches) - value(b, by, p, quizBranches);
      if (difference) return difference;
    }
    return 0;
  });
}

/** Moves one item, returning a new list. Out-of-range moves change nothing. */
export function move<T>(list: T[], from: number, to: number) {
  if (from < 0 || from >= list.length || to < 0 || to >= list.length) return list;
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}