import { describe, expect, it } from 'vitest';
import { history, mockRound, roundsIn } from './history';
import { EMPTY_PROFILE, type Cutoffs } from './predict';
import type { Choice } from './preferences';

const data: Cutoffs = {
  sample: true,
  files: [],
  institutes: ['SAMPLE College'],
  programmes: ['SAMPLE A', 'SAMPLE B'],
  rows: [
    [0, 0, 'AI', 'OPEN', 'Gender-Neutral', 'JoSAA', 2026, 1, 100],
    [0, 0, 'AI', 'OPEN', 'Gender-Neutral', 'JoSAA', 2026, 2, 200],
    [0, 0, 'AI', 'SC', 'Gender-Neutral', 'JoSAA', 2026, 1, 50],
    [0, 1, 'AI', 'OPEN', 'Gender-Neutral', 'JoSAA', 2026, 1, 500],
  ],
};
const choice = (programme: string): Choice => ({
  id: programme, institute: 'SAMPLE College', programme, counselling: 'JoSAA',
  branchId: '', band: 'Safe', median: 1, seat: 'OPEN', quota: 'AI',
});
const profile = { ...EMPTY_PROFILE, main: { common: 150 } };

describe('closing rank history', () => {
  it('groups by year and round, and only shows seats you can take', () => {
    const { years, yours } = history(data, choice('SAMPLE A'), profile, {});
    expect(yours).toBe(true);
    expect(years.map((y) => y.year)).toEqual([2026]);
    expect(years[0].rounds.map((r) => [r.round, r.seats.map((s) => s.closing)])).toEqual([[1, [100]], [2, [200]]]);
  });

  it('falls back to the saved seat type when no rank is entered', () => {
    const { years, yours } = history(data, choice('SAMPLE A'), EMPTY_PROFILE, {});
    expect(yours).toBe(false);
    expect(years[0].rounds[0].seats.map((s) => s.seat)).toEqual(['OPEN']);
  });
});

describe('JoSAA and CSAB together', () => {
  const both: Cutoffs = { ...data, rows: [...data.rows, [0, 0, 'AI', 'OPEN', 'Gender-Neutral', 'CSAB', 2026, 1, 900]] };

  it('lists CSAB rounds after JoSAA rounds', () => {
    const { years } = history(both, choice('SAMPLE A'), profile, {});
    expect(years[0].rounds.map((r) => `${r.counselling} ${r.round}`)).toEqual(['JoSAA 1', 'JoSAA 2', 'CSAB 1']);
  });

  it('keeps CSAB ranks out of a JoSAA mock round', () => {
    expect(mockRound(both, [choice('SAMPLE A')], profile, {}, 2026, 1)[0].outcome).toBe('past');
  });
});

describe('mock round', () => {
  const list = [choice('SAMPLE A'), choice('SAMPLE B')];

  it('lists the rounds in the data', () => {
    expect(roundsIn(data)).toEqual([{ year: 2026, round: 1 }, { year: 2026, round: 2 }]);
  });

  it('gives the first choice within the closing rank', () => {
    expect(mockRound(data, list, profile, {}, 2026, 1).map((l) => l.outcome)).toEqual(['past', 'allotted']);
    expect(mockRound(data, list, profile, {}, 2026, 2).map((l) => l.outcome)).toEqual(['allotted', 'not-reached']);
  });

  it('says so when there is no seat you can take', () => {
    expect(mockRound(data, list, EMPTY_PROFILE, {}, 2026, 1).map((l) => l.outcome)).toEqual(['no-seat', 'no-seat']);
  });
});
