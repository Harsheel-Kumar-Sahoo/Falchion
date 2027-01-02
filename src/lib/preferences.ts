/** The student's saved preference list. */
import type { BandId } from '../config/prediction';
import type { Option } from './predict';

/** A copy of what was shown when the student added it. */
export interface Choice {
  id: string;
  institute: string;
  programme: string;
  counselling: 'JoSAA' | 'CSAB';
  branchId: string;
  band: BandId | 'Out of range'; // refreshed from your current ranks when shown
  median: number;
  seat: string;
  quota: string;
}

export const choiceId = (o: Pick<Option, 'counselling' | 'institute' | 'programme'>) =>
  `${o.counselling}|${o.institute}|${o.programme}`;

/** Moves one item, returning a new list. Out-of-range moves change nothing. */
export function move<T>(list: T[], from: number, to: number) {
  if (from < 0 || from >= list.length || to < 0 || to >= list.length) return list;
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
/** Gives saved choices the same fit label the results page shows for your ranks today. */
export function withCurrentBands(choices: Choice[], options: Option[]): Choice[] {
  if (!options.length) return choices; // no ranks entered, so keep what was saved
  const now = new Map(options.map((o) => [choiceId(o), o]));
  return choices.map((c) => {
    const o = now.get(c.id);
    return o ? { ...c, band: o.band, median: o.median, seat: o.seat, quota: o.quota } : { ...c, band: 'Out of range' };
  });
}
