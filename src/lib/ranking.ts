/** Orders college options by what the student said matters most. */
import locationData from '../data/institute_location.json';

export type Criterion =
  | 'interest' | 'placement' | 'life' | 'fees' | 'home' | 'type' | 'ranking' | 'research' | 'startup' | 'rank';

export const CRITERIA: Record<Criterion, { title: string; detail: string }> = {
  interest: { title: 'My interest', detail: 'Branches that match your quiz answers' },
  placement: { title: 'Placement', detail: 'Median salary published for the institute' },
  life: { title: 'College life', detail: 'Campus, hostels and activities' },
  fees: { title: 'Fees and scholarships', detail: 'Lower yearly fee comes first. Check scholarships separately.' },
  home: { title: 'Closeness to home', detail: 'Institutes located in your home state come first' },
  type: { title: 'Institute type', detail: 'The type you choose here comes first' },
  ranking: { title: 'Institute ranking', detail: 'NIRF engineering rank' },
  research: { title: 'Higher studies and research', detail: 'Research work and the path to further study' },
  startup: { title: 'Startup and entrepreneurship support', detail: 'Incubators and support for new ventures' },
  rank: { title: 'How competitive the seat is', detail: 'Seats that closed at better ranks come first' },
};
export const DEFAULT_ORDER = Object.keys(CRITERIA) as Criterion[];

/** Keeps a saved order working when priorities are added or removed. */
export const completeOrder = (order: Criterion[]) => [
  ...order.filter((c) => c in CRITERIA),
  ...DEFAULT_ORDER.filter((c) => !order.includes(c)),
];

export const INSTITUTE_TYPES = ['IIT', 'NIT', 'IIIT', 'Other'] as const;
export type InstituteType = (typeof INSTITUTE_TYPES)[number];

/** Read from the institute's name. */
export function typeOf(institute: string): InstituteType {
  const name = institute.toLowerCase();
  if (name.startsWith('indian institute of technology')) return 'IIT';
  if (name.includes('indian institute of information technology')) return 'IIIT';
  if (name.includes('national institute of technology')) return 'NIT';
  return 'Other';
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

/** How to read each published figure, and whether a bigger number is better. */
const FIGURES = {
  placement: { read: (i?: InstituteInfo) => i?.placement?.medianSalaryInr, higher: true },
  life: { read: (i?: InstituteInfo) => i?.life?.score, higher: true },
  fees: { read: (i?: InstituteInfo) => i?.fees?.annualFeeInr, higher: false },
  ranking: { read: (i?: InstituteInfo) => i?.ranking?.nirfRank, higher: false },
  research: { read: (i?: InstituteInfo) => i?.research?.score, higher: true },
  startup: { read: (i?: InstituteInfo) => i?.startup?.score, higher: true },
};

/** A published figure counts only when at least this many institutes have it. */
export const MIN_FIGURES = 15;

/** What the student told us about themselves. */
export interface About {
  profile?: { homeState: string };
  instituteType?: InstituteType | '';
  minFigures?: number; // lowered only in tests
}

export interface Rankable {
  institute: string;
  branchId: string;
  median: number; // closing rank
}

/** A criterion can only be used if we know enough to apply it. */
export function hasData(c: Criterion, info: Record<string, InstituteInfo>, quizBranches: string[], about: About = {}) {
  if (c === 'interest') return quizBranches.length > 0;
  if (c === 'rank') return true;
  if (c === 'home') return Boolean(about.profile?.homeState);
  if (c === 'type') return Boolean(about.instituteType);
  const count = Object.values(info).filter((i) => FIGURES[c].read(i) !== undefined).length;
  return count >= (about.minFigures ?? MIN_FIGURES);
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
  const byRank = [...new Set(options.map((o) => o.median))].sort((a, b) => a - b);

  const value = (o: T, c: Criterion) => {
    if (c === 'interest') {
      const at = quizBranches.indexOf(o.branchId);
      return at < 0 ? 0 : (quizBranches.length - at) / quizBranches.length;
    }
    if (c === 'rank') return byRank.length < 2 ? 1 : 1 - byRank.indexOf(o.median) / (byRank.length - 1);
    if (c === 'home') return LOCATIONS[o.institute] === about.profile?.homeState ? 1 : 0;
    if (c === 'type') return typeOf(o.institute) === about.instituteType ? 1 : 0;

    const { read, higher } = FIGURES[c];
    const all = Object.values(info).flatMap((i) => read(i) ?? []);
    const low = Math.min(...all);
    const high = Math.max(...all);
    const mine = read(info[o.institute]);
    if (mine === undefined) return -1;
    if (high === low) return 0;
    return (higher ? mine - low : high - mine) / (high - low);
  };

  return [...options].sort((a, b) => {
    for (const c of used) {
      const difference = value(b, c) - value(a, c);
      if (difference) return difference;
    }
    return a.median - b.median;
  });
}