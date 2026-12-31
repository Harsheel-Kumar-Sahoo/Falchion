// TypeScript schemas for Falchion data files (src/data/)

export type CategoryType = "engineering" | "other";

export type ScoreBasis = "sourced" | "judgement";

export interface Programme {
  programmeId: string;
  officialName: string;
  degree: string;
  durationYears: number;
  branchId: string;
  instituteTypes: string[];
  includeInPredictions: boolean;
}

export interface SimilarBranch {
  branchId: string;
  difference: string;
}

export interface SourceRef {
  url: string;
  accessedOn: string;
}

export interface Branch {
  branchId: string;
  name: string;
  category: CategoryType;
  summary: string;
  whoMayEnjoy: string[];
  myths: string[];
  coreSubjects: string[];
  studyTasks: string[];
  workTasks: string[];
  workSettings: string[];
  likes: string[];
  tolerates: string[];
  careerPaths: string[];
  higherStudy: string[];
  governmentAndPSU: string[];
  similar: SimilarBranch[];
  sources: SourceRef[];
}

export interface ScoreEntry {
  score: number;
  reason: string;
  basis: ScoreBasis;
}

export interface BranchScore {
  branchId: string;
  scores: Record<string, ScoreEntry>;
}

export interface Dimension {
  dimensionId: string;
  label: string;
  definition: string;
  evidenceNote: string;
}