/** Deterministic quiz scoring. No network, no AI, no randomness. */
import type { BranchScore } from '../data/schemas';

export interface Question {
  id: string;
  set: 'quick' | 'detailed';
  order: number;
  origin: string;
  text: string;
  weights: Record<string, number>; // dimensionId -> weight
}

export type Mode = 'quick' | 'detailed';
export type Answer = 1 | 2 | 3 | 4 | 5 | 'not-sure';
export type Answers = Record<string, Answer>;

export const RULES = {
  minRated: 0.6,     // share of questions that need a 1-5 rating
  maxEmptyDims: 2,   // dimensions allowed to have no rating
  uniformVariance: 0.25,
  tieGap: 0.02,      // neighbours closer than this are a tie
  closeSpread: 0.08, // first to last of the top list
  topCount: 5,
};

export interface Ranked {
  branchId: string;
  tiedWithPrevious: boolean;
  matches: string[];   // dimensionIds you enjoy and the branch uses a lot
  frictions: string[]; // dimensionIds you rated low and the branch uses a lot
}

export interface Result {
  status: 'ok' | 'close' | 'incomplete' | 'uniform' | 'no-scores';
  profile: Record<string, number>; // 0..1, used for wording only, never shown
  top: Ranked[];
}

export const questionsFor = (all: Question[], mode: Mode) =>
  all.filter((q) => mode === 'detailed' || q.set === 'quick').sort((a, b) => a.order - b.order);

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / (v.length || 1);
const centre = (v: number[]) => v.map((x) => x - mean(v));

function cosine(a: number[], b: number[]) {
  const dot = a.reduce((sum, x, i) => sum + x * b[i], 0);
  const size = Math.hypot(...a) * Math.hypot(...b);
  return size === 0 ? 0 : dot / size;
}

export function scoreQuiz(
  questions: Question[],
  answers: Answers,
  dimensionIds: string[],
  branches: BranchScore[] | null,
): Result {
  const sums: Record<string, number> = {};
  const weights: Record<string, number> = {};
  const ratings: number[] = [];

  for (const q of questions) {
    const a = answers[q.id];
    if (typeof a !== 'number') continue; // unanswered or "Not sure" is not scored
    ratings.push(a);
    for (const [dim, w] of Object.entries(q.weights)) {
      sums[dim] = (sums[dim] ?? 0) + ((a - 1) / 4) * w;
      weights[dim] = (weights[dim] ?? 0) + w;
    }
  }

  const covered = dimensionIds.filter((d) => weights[d] > 0);
  const profile = Object.fromEntries(covered.map((d) => [d, sums[d] / weights[d]]));
  const stop = (status: Result['status']): Result => ({ status, profile, top: [] });

  if (ratings.length < RULES.minRated * questions.length || dimensionIds.length - covered.length > RULES.maxEmptyDims) {
    return stop('incomplete');
  }
  if (mean(centre(ratings).map((x) => x * x)) < RULES.uniformVariance) return stop('uniform');

  // Only branches that have a score for every dimension you answered can be compared fairly
  const usable = (branches ?? []).filter((b) => covered.every((d) => typeof b.scores[d]?.score === 'number'));
  if (usable.length === 0) return stop('no-scores');

  const you = centre(covered.map((d) => profile[d]));
  const ranked = usable
    .map((b) => ({ b, similarity: cosine(you, centre(covered.map((d) => b.scores[d].score / 5))) }))
    .sort((x, y) => y.similarity - x.similarity || x.b.branchId.localeCompare(y.b.branchId))
    .slice(0, RULES.topCount);

  const top: Ranked[] = ranked.map(({ b, similarity }, i) => {
    const heavy = covered.filter((d) => b.scores[d].score >= 3);
    return {
      branchId: b.branchId,
      tiedWithPrevious: i > 0 && ranked[i - 1].similarity - similarity < RULES.tieGap,
      matches: heavy
        .filter((d) => profile[d] >= 0.6)
        .sort((x, y) => profile[y] * b.scores[y].score - profile[x] * b.scores[x].score)
        .slice(0, 3),
      frictions: heavy.filter((d) => profile[d] <= 0.4).sort((x, y) => profile[x] - profile[y]),
    };
  });

  const spread = ranked.length > 1 ? ranked[0].similarity - ranked[ranked.length - 1].similarity : Infinity;
  return { status: spread < RULES.closeSpread ? 'close' : 'ok', profile, top };
}

/** True once every question of the quick quiz (or the longer one) has an answer. */
export const hasFinishedQuiz = (all: Question[], answers: Answers) =>
  questionsFor(all, 'quick').every((q) => answers[q.id] !== undefined);

/** How closely each branch's pattern matches yours, from 0 to 100. A similarity score, not a probability. */
export function matchScores(result: Result, branches: BranchScore[] | null): Record<string, number> {
  if (result.status !== 'ok' && result.status !== 'close') return {};
  const covered = Object.keys(result.profile);
  const you = centre(covered.map((d) => result.profile[d]));
  return Object.fromEntries(
    (branches ?? [])
      .filter((b) => covered.every((d) => typeof b.scores[d]?.score === 'number'))
      .map((b) => {
        const similarity = cosine(you, centre(covered.map((d) => b.scores[d].score / 5)));
        return [b.branchId, Math.round(Math.max(0, similarity) * 100)];
      }),
  );
}

/**
 * The result to show for the saved answers. A detailed quiz that is only partly done
 * must not wipe out the matches the quick quiz already gave.
 */
export function savedResult(all: Question[], mode: Mode, answers: Answers, dimensionIds: string[], branches: BranchScore[] | null) {
  const result = scoreQuiz(questionsFor(all, mode), answers, dimensionIds, branches);
  if (mode === 'detailed' && result.status === 'incomplete') {
    const quick = scoreQuiz(questionsFor(all, 'quick'), answers, dimensionIds, branches);
    if (quick.top.length) return { ...quick, fromQuick: true };
  }
  return { ...result, fromQuick: false };
}

/** Why a card has no interest match, in words a student can act on. */
export const noMatchReason = (status: Result['status']) =>
  status === 'incomplete' ? 'Finish the quiz to see this'
  : status === 'uniform' ? 'Quiz answers are too similar'
  : 'Not available';
