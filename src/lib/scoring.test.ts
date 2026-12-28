import { describe, expect, it } from 'vitest';
import type { BranchScore } from '../data/schemas';
import { branchIds, dimensionIds, programmes, questions } from './catalog';
import { PAIRS, pairsFor } from './pairs';
import { questionsFor, scoreQuiz, type Answers } from './scoring';

const quick = questionsFor(questions, 'quick');
const [math, , , , software] = dimensionIds;

/** Test-only branch: high in the given dimensions, low elsewhere. Not real data. */
const fake = (branchId: string, high: string[]): BranchScore => ({
  branchId,
  scores: Object.fromEntries(
    dimensionIds.map((d) => [d, { score: high.includes(d) ? 5 : 1, reason: 'test', basis: 'judgement' as const }]),
  ),
});
const branches = [fake('cse', [software, math]), fake('civil', [dimensionIds[7]]), fake('design', [dimensionIds[8]])];

const answer = (pick: (weights: Record<string, number>, i: number) => Answers[string]): Answers =>
  Object.fromEntries(quick.map((q, i) => [q.id, pick(q.weights, i)]));
const likesSoftware = answer((w, i) => (w[software] || w[math] ? 5 : i % 2 ? 1 : 2));

describe('scoreQuiz', () => {
  it('ranks the branch that fits, even with fewer than five branches', () => {
    const r = scoreQuiz(quick, likesSoftware, dimensionIds, branches);
    expect(r.status).toBe('ok');
    expect(r.top[0].branchId).toBe('cse');
    expect(r.top[0].matches).toContain(software);
  });

  it('flags an incomplete quiz', () => {
    expect(scoreQuiz(quick, answer(() => 'not-sure'), dimensionIds, branches).status).toBe('incomplete');
    expect(scoreQuiz(quick, {}, dimensionIds, branches).top).toEqual([]);
  });

  it('flags uniform answers', () => {
    expect(scoreQuiz(quick, answer(() => 4), dimensionIds, branches).status).toBe('uniform');
  });

  it('does not score "Not sure"', () => {
    const skipped = quick.find((q) => q.weights[software])!;
    const before = scoreQuiz(quick, likesSoftware, dimensionIds, branches);
    const after = scoreQuiz(quick, { ...likesSoftware, [skipped.id]: 'not-sure' }, dimensionIds, branches);
    expect(after.profile[software]).toBeCloseTo(before.profile[software]);
  });

  it('flags ties', () => {
    const twins = [fake('a', [software]), fake('b', [software])];
    const r = scoreQuiz(quick, likesSoftware, dimensionIds, twins);
    expect(r.status).toBe('close');
    expect(r.top[1].tiedWithPrevious).toBe(true);
  });

  it('gives a profile but no ranking without usable scores', () => {
    for (const data of [null, [], [{ branchId: 'x', scores: {} }]]) {
      const r = scoreQuiz(quick, likesSoftware, dimensionIds, data);
      expect(r.status).toBe('no-scores');
      expect(r.profile[software]).toBe(1);
    }
  });
});

describe('data', () => {
  it('has 200 programmes and 43 branches', () => {
    expect(programmes).toHaveLength(200);
    expect(branchIds).toHaveLength(43);
  });

  it('has 20 quick and 55 detailed questions covering every dimension', () => {
    expect(quick).toHaveLength(20);
    expect(questionsFor(questions, 'detailed')).toHaveLength(55);
    for (const d of dimensionIds) expect(quick.some((q) => q.weights[d])).toBe(true);
    for (const q of questions) for (const d of Object.keys(q.weights)) expect(dimensionIds).toContain(d);
  });

  it('reads all 11 comparison cards with known branch ids', () => {
    expect(PAIRS).toHaveLength(11);
    for (const p of PAIRS) {
      expect(p.title && p.why && p.difference).toBeTruthy();
      for (const id of p.branchIds) expect(branchIds).toContain(id);
    }
    expect(pairsFor(['ece', 'ee']).map((p) => p.title)[0]).toContain('ECE');
    expect(pairsFor(['ece', 'civil'])).toEqual([]);
  });
});
