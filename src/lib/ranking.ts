/** Orders college options by what the student said matters most. */
export type Criterion = 'interest' | 'placement' | 'life' | 'rank';

export const CRITERIA: Record<Criterion, { title: string; detail: string }> = {
  interest: { title: 'My interest', detail: 'Branches that match your quiz answers' },
  placement: { title: 'Placement', detail: 'Median salary published for the institute' },
  life: { title: 'College life', detail: 'Campus, hostels and activities' },
  rank: { title: 'How competitive the seat is', detail: 'Seats that closed at better ranks come first' },
};
export const DEFAULT_ORDER: Criterion[] = ['interest', 'placement', 'life', 'rank'];

/** Facts you add to src/data/institute_info.json. Each needs a source and a year. */
export interface InstituteInfo {
  placement?: { medianSalaryInr: number; source: string; year: number };
  life?: { score: number; source: string; year: number }; // score from 0 to 5
}

export interface Rankable {
  institute: string;
  branchId: string;
  median: number; // closing rank
}

/** A criterion can only be used if there is data for at least one institute. */
export function hasData(c: Criterion, info: Record<string, InstituteInfo>, quizBranches: string[]) {
  if (c === 'interest') return quizBranches.length > 0;
  if (c === 'rank') return true;
  return Object.values(info).some((i) => i[c]);
}

/**
 * A strict order: the first priority sorts the list, and each later one only separates exact ties.
 * An institute with no figure gets the middle value, so it is neither rewarded nor punished.
 */
export function rankOptions<T extends Rankable>(
  options: T[],
  order: Criterion[],
  quizBranches: string[],
  info: Record<string, InstituteInfo>,
): T[] {
  const used = order.filter((c) => hasData(c, info, quizBranches));
  const salaries = Object.values(info).flatMap((i) => (i.placement ? [i.placement.medianSalaryInr] : []));
  const low = Math.min(...salaries);
  const high = Math.max(...salaries);
  const byRank = [...new Set(options.map((o) => o.median))].sort((a, b) => a - b);

  const value = (o: T, c: Criterion) => {
    if (c === 'interest') {
      const at = quizBranches.indexOf(o.branchId);
      return at < 0 ? 0 : (quizBranches.length - at) / quizBranches.length;
    }
    if (c === 'rank') return byRank.length < 2 ? 1 : 1 - byRank.indexOf(o.median) / (byRank.length - 1);
    if (c === 'life') return info[o.institute]?.life ? info[o.institute].life!.score / 5 : 0.5;
    const salary = info[o.institute]?.placement?.medianSalaryInr;
    return salary === undefined || high === low ? 0.5 : (salary - low) / (high - low);
  };

  return [...options].sort((a, b) => {
    for (const c of used) {
      const difference = value(b, c) - value(a, c);
      if (difference) return difference;
    }
    return a.median - b.median;
  });
}