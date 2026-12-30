import { describe, expect, it } from 'vitest';
import { completeOrder, hasData, rankOptions, typeOf, type InstituteInfo } from './ranking';

// Made-up entries, used only to check the ordering rules
const options = [
  { institute: 'SAMPLE A', branchId: 'civil', median: 100 },
  { institute: 'SAMPLE B', branchId: 'cse', median: 900 },
];
const info: Record<string, InstituteInfo> = {
  'SAMPLE A': { placement: { medianSalaryInr: 2, source: 'test', year: 2026 } },
  'SAMPLE B': { placement: { medianSalaryInr: 1, source: 'test', year: 2026 } },
};
const first = (...args: Parameters<typeof rankOptions<(typeof options)[number]>>) => rankOptions(...args)[0].institute;

describe('rankOptions', () => {
  it('follows the order the student chose', () => {
    expect(first(options, ['interest', 'rank'], ['cse'], {})).toBe('SAMPLE B');
    expect(first(options, ['rank', 'interest'], ['cse'], {})).toBe('SAMPLE A');
    expect(first(options, ['placement', 'interest'], ['cse'], info, { minFigures: 1 })).toBe('SAMPLE A');
  });

  it('ignores a priority that has no data', () => {
    expect(hasData('placement', {}, [])).toBe(false);
    expect(hasData('life', info, [])).toBe(false);
    expect(first(options, ['placement', 'interest', 'rank'], ['cse'], {})).toBe('SAMPLE B');
  });

  it('uses home state, institute type and lower fees', () => {
    const real = [
      { institute: 'Indian Institute of Technology Bombay', branchId: 'cse', median: 100 },
      { institute: 'National Institute of Technology Calicut', branchId: 'cse', median: 900 },
    ];
    const kerala = { profile: { homeState: 'Kerala' } };
    expect(rankOptions(real, ['home'], [], {}, kerala)[0].institute).toBe(real[1].institute);
    expect(rankOptions(real, ['type'], [], {}, { instituteType: 'NIT' })[0].institute).toBe(real[1].institute);
    const fees: Record<string, InstituteInfo> = {
      'SAMPLE A': { fees: { annualFeeInr: 2, source: 'test', year: 2026 } },
      'SAMPLE B': { fees: { annualFeeInr: 1, source: 'test', year: 2026 } },
    };
    expect(first(options, ['fees'], [], fees, { minFigures: 1 })).toBe('SAMPLE B');
  });

  it('reads the type from the name and completes an old saved order', () => {
    expect(typeOf('INDIAN INSTITUTE OF INFORMATION TECHNOLOGY SENAPATI MANIPUR')).toBe('IIIT');
    expect(typeOf('Indian Institute of Science, Bangalore')).toBe('Other');
    const order = completeOrder(['rank', 'interest']);
    expect(order.slice(0, 2)).toEqual(['rank', 'interest']);
    expect(order).toHaveLength(10);
  });

  it('puts an institute without a NIRF rank after a ranked one', () => {
    const nirf: Record<string, InstituteInfo> = { 'SAMPLE B': { ranking: { nirfRank: 90, source: 'test', year: 2025 } } };
    expect(first(options, ['ranking'], [], nirf, { minFigures: 1 })).toBe('SAMPLE B');
  });

  it('lists unknown figures last and ignores a priority with too few', () => {
    const one: Record<string, InstituteInfo> = { 'SAMPLE B': info['SAMPLE B'] };
    expect(first(options, ['placement'], [], one, { minFigures: 1 })).toBe('SAMPLE B');
    expect(hasData('placement', one, [])).toBe(false);
  });
});