/** Closing ranks of one saved choice, by year, counselling and round, and a practice allotment round. */
import { quotaAllows, rankFor, type Cutoffs, type Profile, type Row } from './predict';
import type { Choice } from './preferences';

type States = Record<string, string[]>;
type Wanted = Pick<Choice, 'institute' | 'programme' | 'counselling' | 'seat' | 'quota'>;

export interface SeatRank {
  quota: string;
  seat: string;
  gender: string;
  closing: number;
  rank?: number; // your rank for this seat, if you can take it
}

export interface YearRanks {
  year: number;
  rounds: { counselling: Choice['counselling']; round: number; seats: SeatRank[] }[];
}

/** Rows for this institute and programme, in both JoSAA and CSAB. */
function rowsOf(data: Cutoffs, c: Wanted) {
  const i = data.institutes.indexOf(c.institute);
  const p = data.programmes.indexOf(c.programme);
  const rows = data.rows.filter((r) => r[0] === i && r[1] === p);
  return { rows, hasGoa: data.rows.some((r) => r[0] === i && r[2] === 'GO') };
}

/** Your rank for the seat in this row, or undefined if your details do not allow it. */
function myRank(row: Row, institute: string, profile: Profile, states: States, hasGoa: boolean) {
  const rank = rankFor(profile, institute, row[3], row[4]);
  return rank && quotaAllows(row[2], profile.homeState, states[institute], hasGoa) ? rank : undefined;
}

/** Open seats before category seats, gender-neutral before female-only. */
const order = (s: SeatRank) => (s.seat.startsWith('OPEN') ? 0 : 2) + (/female/i.test(s.gender) ? 1 : 0);

const seatOf = (row: Row, rank?: number): SeatRank => ({ quota: row[2], seat: row[3], gender: row[4], closing: row[8], rank });

/** JoSAA comes before CSAB, which runs after it. */
const byTime = (a: Row, b: Row) => a[6] - b[6] || (a[5] === b[5] ? a[7] - b[7] : a[5] === 'JoSAA' ? -1 : 1);

/**
 * Every seat you can take. If your rank details are not filled in (or none fits),
 * shows the seat type that was saved with the choice.
 */
export function history(data: Cutoffs, choice: Wanted, profile: Profile, states: States) {
  const { rows, hasGoa } = rowsOf(data, choice);
  let picked = rows
    .map((row) => ({ row, rank: myRank(row, choice.institute, profile, states, hasGoa) }))
    .filter((x) => x.rank !== undefined);
  const yours = picked.length > 0;
  if (!yours) {
    picked = rows.filter((r) => r[3] === choice.seat && r[2] === choice.quota).map((row) => ({ row, rank: undefined }));
  }

  const years: YearRanks[] = [];
  for (const { row, rank } of [...picked].sort((a, b) => byTime(a.row, b.row))) {
    let year = years.find((y) => y.year === row[6]);
    if (!year) years.push((year = { year: row[6], rounds: [] }));
    let round = year.rounds.find((r) => r.counselling === row[5] && r.round === row[7]);
    if (!round) year.rounds.push((round = { counselling: row[5], round: row[7], seats: [] }));
    round.seats.push(seatOf(row, rank));
  }
  for (const y of years) for (const r of y.rounds) r.seats.sort((a, b) => order(a) - order(b));
  return { years, yours };
}

/** Rounds present in the data, oldest first. */
export function roundsIn(data: Cutoffs) {
  const keys = new Set(data.rows.filter((r) => r[5] === 'JoSAA').map((r) => `${r[6]}-${r[7]}`));
  return [...keys]
    .map((k) => k.split('-').map(Number))
    .map(([year, round]) => ({ year, round }))
    .sort((a, b) => a.year - b.year || a.round - b.round);
}

export type Outcome = 'allotted' | 'past' | 'no-seat' | 'not-reached';

export interface MockLine {
  choice: Choice;
  outcome: Outcome;
  seat?: SeatRank; // the seat given, or the closest one you missed
}

/** Goes down the list and gives the first seat whose past closing rank you are within. */
export function mockRound(data: Cutoffs, choices: Choice[], profile: Profile, states: States, year: number, round: number) {
  let done = false;
  return choices.map((choice): MockLine => {
    if (done) return { choice, outcome: 'not-reached' };
    const { rows, hasGoa } = rowsOf(data, choice);
    const seats = rows
      .filter((r) => r[5] === choice.counselling && r[6] === year && r[7] === round)
      .map((r) => seatOf(r, myRank(r, choice.institute, profile, states, hasGoa)))
      .filter((s) => s.rank !== undefined)
      .sort((a, b) => order(a) - order(b));
    if (!seats.length) return { choice, outcome: 'no-seat' };
    const given = seats.find((s) => s.rank! <= s.closing);
    if (given) {
      done = true;
      return { choice, outcome: 'allotted', seat: given };
    }
    const closest = seats.reduce((a, b) => (b.rank! / b.closing < a.rank! / a.closing ? b : a));
    return { choice, outcome: 'past', seat: closest };
  });
}
