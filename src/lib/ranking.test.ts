import { describe, expect, it } from 'vitest';
import { completeOrder, hasData, rankOptions, typeOf, type InstituteInfo } from './ranking';

// Made-up entries, used only to check the ordering rules
const options = [
  { institute: 'SAMPLE A', branchId: 'civil', median: 100, band: 'Ambitious' as const },
  { institute: 'SAMPLE B', branchId: 'cse', median: 900, band: 'Safe' as const },
];
const info: Record<string, InstituteInfo> = {
  'SAMPLE A': { placement: { medianSalaryInr: 2, source: 'test', year: 2026 } },
  'SAMPLE B': { placement: { medianSalaryInr: 1, source: 'test', year: 2026 } },
};
const first = (...args: Parameters<typeof rankOptions<(typeof options)[number]>>) => rankOptions(...args)[0].institute;

describe('rankOptions', () => {
  it('follows the order the student chose', () => {
    expect(first(options, ['interest', 'placement'], ['cse'], info, { minFigures: 1 })).toBe('SAMPLE B');
    expect(first(options, ['placement', 'interest'], ['cse'], info, { minFigures: 1 })).toBe('SAMPLE A');
    expect(first(options, ['chance'], [], {})).toBe('SAMPLE B');
  });

  it('ignores a priority that has no data', () => {
    expect(hasData('placement', {}, [])).toBe(false);
    expect(first(options, ['placement', 'interest'], ['cse'], {})).toBe('SAMPLE B');
  });

  it('uses home state and institute type', () => {
    const real = [
      { institute: 'Indian Institute of Technology Bombay', branchId: 'cse', median: 100, band: 'Safe' as const },
      { institute: 'National Institute of Technology Calicut', branchId: 'cse', median: 900, band: 'Safe' as const },
    ];
    const kerala = { profile: { homeState: 'Kerala' } };
    expect(rankOptions(real, ['home'], [], {}, kerala)[0].institute).toBe(real[1].institute);
    expect(rankOptions(real, ['nit', 'iit'], [], {})[0].institute).toBe(real[1].institute);
    expect(rankOptions(real, ['iit', 'nit'], [], {})[0].institute).toBe(real[0].institute);
  });

  it('reads the type from the name and completes an old saved order', () => {
    expect(typeOf('INDIAN INSTITUTE OF INFORMATION TECHNOLOGY SENAPATI MANIPUR')).toBe('IIIT');
    expect(typeOf('Indian Institute of Science, Bangalore')).toBe('GFTI');
    const order = completeOrder(['chance', 'interest']);
    expect(order.slice(0, 2)).toEqual(['chance', 'interest']);
    expect(order).toHaveLength(8);
  });

  it('lists unknown figures last and ignores a priority with too few', () => {
    const one: Record<string, InstituteInfo> = { 'SAMPLE B': info['SAMPLE B'] };
    expect(first(options, ['placement'], [], one, { minFigures: 1 })).toBe('SAMPLE B');
    expect(hasData('placement', one, [])).toBe(false);
  });
});