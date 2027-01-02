import { describe, expect, it } from 'vitest';
import scoreData from '../data/branch_scores.json';
import cutoffData from '../data/cutoffs.json';
import type { BranchScore } from '../data/schemas';
import { branchIds, dimensionIds, programmes, questions } from './catalog';
import { matchesInstitute } from './instituteSearch';
import { searchProgrammes } from './programmeSearch';
import { isValidRank } from './rankLimits';
import { questionsFor, savedResult, scoreQuiz, type Answer } from './scoring';

const scores = scoreData as unknown as BranchScore[];
const items = programmes.map((p) => ({
  text: p.officialName,
  institutes: cutoffData.rows
    .filter((r) => (cutoffData.programmes[r[1] as number] as string).replace(/\s+/g, ' ') === p.officialName)
    .map((r) => cutoffData.institutes[r[0] as number])
    .filter((v, i, a) => a.indexOf(v) === i),
  branch: p.branchId,
}));
const count = (q: string) => searchProgrammes(items, q).length;

describe('reported bugs', () => {
  it('ranks branches from varied answers', () => {
    expect(scores.map((s) => s.branchId).sort()).toEqual(branchIds);
    const list = questionsFor(questions, 'quick');
    const answers = Object.fromEntries(list.map((q, i) => [q.id, ((i % 5) + 1) as Answer]));
    expect(scoreQuiz(list, answers, dimensionIds, scores).top).toHaveLength(5);
  });

  it('rejects impossible ranks', () => {
    expect(isValidRank('main', 0)).toBe(false);
    expect(isValidRank('advanced', 999999999)).toBe(false);
    expect(isValidRank('main', 1.5)).toBe(false);
    expect(isValidRank('advanced', 1200)).toBe(true);
  });

  it('finds programmes by institute, short form and typo', () => {
    expect(count('IIT Bombay')).toBeGreaterThan(0);
    expect(count('IIT Bombay CSE')).toBeGreaterThan(0);
    expect(count('mechnical')).toBe(count('mechanical'));
    expect(count('CSE')).toBe(count('computer science'));
    expect(count('zzzzqq')).toBe(0);
    expect(matchesInstitute('Indian Institute of Technology Bombay', 'bombai')).toBe(true);
  });
});

describe('partly done detailed quiz', () => {
  it('keeps the quick quiz matches', () => {
    const quick = questionsFor(questions, 'quick');
    const answers = Object.fromEntries(quick.map((q, i) => [q.id, ((i % 5) + 1) as Answer]));
    const result = savedResult(questions, 'detailed', answers, dimensionIds, scores);
    expect(result.fromQuick).toBe(true);
    expect(result.top).toHaveLength(5);
  });
});
