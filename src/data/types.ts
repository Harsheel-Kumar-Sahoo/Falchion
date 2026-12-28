export type Lang = 'en' | 'hi' | 'gu';
export type LocalText = { en: string; hi?: string; gu?: string };

// ---------- Provenance ----------
export interface Source {
  id: string;
  name: string;
  url: string | null;
  year: number;
  retrievedOn: string; // YYYY-MM-DD
}

/** Every data file has this shape. */
export interface DataFile<T> {
  sample: boolean; // true -> the UI shows a SAMPLE label
  sources: Source[];
  items: T[];
}

/** One sourced value. null is shown as "Not available". */
export type Fact<T> = { value: T; sourceId: string; year: number } | null;

// ---------- Institutions ----------
export type InstituteType = 'IIT' | 'NIT' | 'IIIT' | 'GFTI';

export interface Institution {
  id: string;
  name: string;
  type: InstituteType;
  city: string;
  state: string;
  homeStates: string[]; // states or UTs that count as "home" for HS quota
  website: Fact<string>;
  establishedYear: Fact<number>;
  campusAcres: Fact<number>;
  nirfRank: Fact<number>;
  tuitionPerYearInr: Fact<number>;
  hostelMessPerYearInr: Fact<number>;
  feeWaivers: Fact<LocalText>;
  medianSalaryInr: Fact<number>;
  studentsPlaced: Fact<number>;
  higherStudies: Fact<number>;
  mapUrl: Fact<string>;
  nearestCity: Fact<string>;
  nearestAirport: Fact<{ name: string; km: number }>;
  nearestStation: Fact<{ name: string; km: number }>;
  address: Fact<string>;
  admissionPhone: Fact<string>;
  admissionEmail: Fact<string>;
  antiRaggingPhone: Fact<string>;
}

// ---------- Branches and programmes ----------
export type Level = 'low' | 'medium' | 'high';

export interface Branch {
  id: string;
  name: LocalText;
  about: LocalText | null;
  whoMayEnjoy: LocalText | null;
  myths: LocalText[];
  coreSubjects: LocalText[];
  workMix: { maths: Level; physics: Level; coding: Level; lab: Level } | null;
  jobRoles: LocalText[];
  higherStudy: LocalText[];
  governmentOptions: LocalText[];
  related: { branchId: string; difference: LocalText }[];
}

/** One course at one institute, named exactly as in the OR-CR. */
export interface Program {
  id: string;
  instituteId: string;
  branchId: string;
  name: string;
  degree: string;
  durationYears: 4 | 5;
}

// ---------- Cutoffs ----------
export type Category = 'OPEN' | 'EWS' | 'OBC-NCL' | 'SC' | 'ST';
export type Gender = 'gender-neutral' | 'female-only';
export type Counselling = 'JoSAA' | 'CSAB';

export interface SeatKey {
  instituteId: string;
  programId: string;
  quota: string; // code defined in QuotaRule, e.g. AI, HS, OS
  category: Category;
  pwd: boolean;
  gender: Gender;
}

/** preparatory = the rank had a "P" suffix (preparatory rank list). */
export type Rank = { value: number; preparatory: boolean } | null;

export interface Cutoff extends SeatKey {
  counselling: Counselling;
  year: number;
  round: number;
  isLastRound: boolean;
  opening: Rank;
  closing: Rank;
}

export type QuotaRule = { code: string; instituteId?: string } & (
  | { rule: 'all' | 'home' | 'not-home' }
  | { rule: 'states'; states: string[] }
);

export interface SeatCount extends SeatKey {
  year: number;
  seats: number;
}

// ---------- Quiz (the file you supply) ----------
export interface QuizFile {
  sample: boolean;
  topics: { id: string; label: LocalText }[];
  questions: {
    id: string;
    text: LocalText;
    options: { id: string; label: LocalText; scores: Record<string, number> }[]; // topicId -> points
  }[];
  branchScores: Record<string, Record<string, number>>; // branchId -> topicId -> 0 to 5
}

// ---------- Student (stored on this device only) ----------
/** JoSAA reports PwD closing ranks as PwD ranks, so they are stored separately. */
export interface ExamRanks {
  common: number | null;      // CRL
  category: number | null;    // e.g. OBC-NCL rank
  commonPwd: number | null;   // CRL-PwD
  categoryPwd: number | null; // e.g. OBC-NCL-PwD rank
}

export interface Profile {
  main: ExamRanks;
  advanced: ExamRanks | null; // null = not qualified
  category: Category;
  pwd: boolean;
  gender: 'female' | 'male' | 'other';
  class12State: string;
  language: Lang;
}