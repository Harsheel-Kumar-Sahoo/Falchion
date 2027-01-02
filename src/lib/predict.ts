/** Compares a student's rank with past closing ranks. Runs only in the browser. */
import { BANDS, STATE_QUOTAS, type BandId } from '../config/prediction';

export interface ExamRanks {
  common?: number;      // CRL
  category?: number;    // category rank
  commonPwd?: number;
  categoryPwd?: number;
}

export interface Profile {
  main: ExamRanks;
  advanced: ExamRanks;
  category: 'OPEN' | 'EWS' | 'OBC-NCL' | 'SC' | 'ST';
  pwd: boolean;
  female: boolean;
  homeState: string;
  scores?: Record<string, number>; // other exams, keyed as in data/counselling.ts
}

export const EMPTY_PROFILE: Profile = { main: {}, advanced: {}, category: 'OPEN', pwd: false, female: false, homeState: '' };

/** institute, programme, quota, seat type, gender, counselling, year, round, closing rank */
export type Row = [number, number, string, string, string, 'JoSAA' | 'CSAB', number, number, number];

export interface Cutoffs {
  sample: boolean;
  files: string[];
  institutes: string[];
  programmes: string[];
  rows: Row[];
}

export interface Option {
  institute: string;
  programme: string;
  counselling: 'JoSAA' | 'CSAB';
  quota: string;
  seat: string;
  gender: string;
  band: BandId;
  rank: number;   // the rank of yours that was compared
  median: number;
  years: { year: number; round: number; closing: number }[];
}

export const isAdvancedInstitute = (name: string) =>
  /^Indian Institute\s+of Technology\b|^Indian Institute of Science,? Bang|^SAMPLE IIT/i.test(name);

export function median(values: number[]) {
  const v = [...values].sort((a, b) => a - b);
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}

export const bandFor = (rank: number, closing: number): BandId | null =>
  BANDS.find((b) => rank <= b.factor * closing)?.id ?? null;

/** Your rank for this kind of seat, or undefined if you cannot take it. */
export function rankFor(profile: Profile, institute: string, seat: string, gender: string): number | undefined {
  const match = seat.match(/^(OPEN|EWS|OBC-NCL|SC|ST)( \(PwD\))?$/);
  if (!match) return;
  const [, category, pwdSeat] = match;
  if (category !== 'OPEN' && category !== profile.category) return;
  if (pwdSeat && !profile.pwd) return;
  if (/female/i.test(gender) && !profile.female) return;
  const exam = isAdvancedInstitute(institute) ? profile.advanced : profile.main;
  if (category === 'OPEN') return pwdSeat ? exam.commonPwd : exam.common;
  return pwdSeat ? exam.categoryPwd : exam.category;
}

/** null = we cannot tell, because the institute's home state is not filled in. */
export function quotaAllows(quota: string, homeState: string, homes: string[] | undefined, hasGoa: boolean): boolean | null {
  if (quota === 'AI') return true;
  if (quota in STATE_QUOTAS) return STATE_QUOTAS[quota] === homeState;
  if (quota !== 'HS' && quota !== 'OS') return false;
  if (quota === 'HS' && hasGoa && homeState === 'Goa') return false; // Goa students use GO
  if (!homes?.length) return null;
  return homes.includes(homeState) === (quota === 'HS');
}

export function predict(data: Cutoffs, profile: Profile, states: Record<string, string[]>) {
  const groups = new Map<string, Row[]>();
  for (const row of data.rows) {
    const key = row.slice(0, 6).join('|');
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }

  const goa = new Set(data.rows.filter((r) => r[2] === 'GO').map((r) => r[0]));
  const best = new Map<string, Option>();
  const unknownState = new Set<string>();

  for (const rows of groups.values()) {
    const [i, p, quota, seat, gender, counselling] = rows[0];
    const institute = data.institutes[i];
    const programme = data.programmes[p];
    if (/Bachelor of (Architecture|Planning)/i.test(programme)) continue;
    if (counselling === 'CSAB' && isAdvancedInstitute(institute)) continue;
    const rank = rankFor(profile, institute, seat, gender);
    if (!rank) continue;
    const allowed = quotaAllows(quota, profile.homeState, states[institute], goa.has(i));
    if (allowed === null) unknownState.add(institute);
    if (!allowed) continue;

    // Keep the latest round given for each year
    const byYear = new Map<number, Row>();
    for (const r of rows) if (!byYear.has(r[6]) || byYear.get(r[6])![7] < r[7]) byYear.set(r[6], r);
    const years = [...byYear.values()].map((r) => ({ year: r[6], round: r[7], closing: r[8] })).sort((a, b) => a.year - b.year);
    const middle = median(years.map((y) => y.closing));
    const band = bandFor(rank, middle);
    if (!band) continue;

    // One line per college and course: the seat type that gives you the best chance
    const key = `${counselling}|${i}|${p}`;
    const margin = rank / middle;
    const old = best.get(key);
    if (!old || margin < old.rank / old.median) {
      best.set(key, { institute, programme, counselling, quota, seat, gender, band, rank, median: middle, years });
    }
  }
  return { options: [...best.values()], unknownState: unknownState.size };
}