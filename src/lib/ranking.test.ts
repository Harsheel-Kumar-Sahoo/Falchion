import { describe, expect, it } from 'vitest';
import { hasData, rankOptions, type InstituteInfo } from './ranking';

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
    expect(first(options, ['placement', 'interest'], ['cse'], info)).toBe('SAMPLE A');
  });

  it('ignores a priority that has no data', () => {
    expect(hasData('placement', {}, [])).toBe(false);
    expect(hasData('life', info, [])).toBe(false);
    expect(first(options, ['placement', 'interest', 'rank'], ['cse'], {})).toBe('SAMPLE B');
  });
});