/** Orders college options by what the student said matters most. */
import type { BandId } from '../config/prediction';
import locationData from '../data/institute_location.json';

export type Criterion = 'placement' | 'interest' | 'home' | 'iit' | 'nit' | 'iiit' | 'gfti' | 'chance';

export const CRITERIA: Record<Criterion, { title: string; detail: string }> = {
  placement: { title: 'Placement', detail: 'Median salary published for the institute' },
  interest: { title: 'My interest', detail: 'Branches that match your quiz answers' },
  home: { title: 'Closeness to home', detail: 'Institutes located in your home state come first' },
  iit: { title: 'IIT', detail: 'Indian Institutes of Technology' },
  nit: { title: 'NIT', detail: 'National Institutes of Technology and IIEST Shibpur' },
  iiit: { title: 'IIIT', detail: 'Indian Institutes of Information Technology' },
  gfti: { title: 'GFTI', detail: 'Other government-funded institutes' },
  chance: { title: 'Probability of getting the seat', detail: 'Safe seats first, then Moderate, then Ambitious' },
};
export const DEFAULT_ORDER = Object.keys(CRITERIA) as Criterion[];

/** Keeps a saved order working when priorities are added or removed. */
export const completeOrder = (order: Criterion[]) => [
  ...order.filter((c) => c in CRITERIA),
  ...DEFAULT_ORDER.filter((c) => !order.includes(c)),
];

export const INSTITUTE_TYPES = ['IIT', 'NIT', 'IIIT', 'GFTI'] as const;
export type InstituteType = (typeof INSTITUTE_TYPES)[number];

/** Read from the institute's name. */
export function typeOf(institute: string): InstituteType {
  const name = institute.toLowerCase();
  if (name.startsWith('indian institute of technology')) return 'IIT';
  if (name.includes('indian institute of information technology')) return 'IIIT';
  if (name.includes('national institute of technology') || name.startsWith('indian institute of engineering science')) return 'NIT';
  return 'GFTI';
}

/** The state each institute is in. */
export const LOCATIONS = locationData as Record<string, string>;

/** Facts you add to src/data/institute_info.json. Each needs a source and a year. */
interface Fact {
  source: string;
  year: number;
}
export interface InstituteInfo {
  placement?: Fact & { medianSalaryInr: number };
  life?: Fact & { score: number };     // 0 to 5
  fees?: Fact & { annualFeeInr: number };
  ranking?: Fact & { nirfRank: number };
  research?: Fact & { score: number }; // 0 to 5
  startup?: Fact & { score: number };  // 0 to 5
}

const salaryOf = (i?: InstituteInfo) => i?.placement?.medianSalaryInr;
const CHANCE = { Safe: 2, Moderate: 1, Ambitious: 0, 'Out of range': -1 };

/** A published figure counts only when at least this many institutes have it. */
export const MIN_FIGURES = 15;

/** What the student told us about themselves. */
export interface About {
  profile?: { homeState: string };
  minFigures?: number; // lowered only in tests
}

export interface Rankable {
  institute: string;
  branchId: string;
  median: number; // closing rank
  band: BandId | 'Out of range';
}

/** A criterion can only be used if we know enough to apply it. */
export function hasData(c: Criterion, info: Record<string, InstituteInfo>, quizBranches: string[], about: About = {}) {
  if (c === 'interest') return quizBranches.length > 0;
  if (c === 'home') return Boolean(about.profile?.homeState);
  if (c === 'placement') {
    const count = Object.values(info).filter((i) => salaryOf(i) !== undefined).length;
    return count >= (about.minFigures ?? MIN_FIGURES);
  }
  return true;
}

/**
 * A strict order: the first priority sorts the list, and each later one only separates exact ties.
 * An institute with no figure comes after those with one, so a guess never outranks a known fact.
 */
export function rankOptions<T extends Rankable>(
  options: T[],
  order: Criterion[],
  quizBranches: string[],
  info: Record<string, InstituteInfo>,
  about: About = {},
): T[] {
  const used = order.filter((c) => hasData(c, info, quizBranches, about));

  const value = (o: T, c: Criterion) => {
    if (c === 'interest') {
      const at = quizBranches.indexOf(o.branchId);
      return at < 0 ? 0 : (quizBranches.length - at) / quizBranches.length;
    }
    if (c === 'chance') return CHANCE[o.band];
    if (c === 'home') return LOCATIONS[o.institute] === about.profile?.homeState ? 1 : 0;
    if (c === 'placement') return salaryOf(info[o.institute]) ?? -1;
    return typeOf(o.institute).toLowerCase() === c ? 1 : 0;
  };

  return [...options].sort((a, b) => {
    for (const c of used) {
      const difference = value(b, c) - value(a, c);
      if (difference) return difference;
    }
    return a.median - b.median;
  });
}