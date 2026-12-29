import { describe, expect, it } from 'vitest';
import { kindOf, move, suggestOrder, type Choice } from './preferences';

// Made-up entries, used only to check the ordering rules
const choice = (id: string, institute: string, branchId: string, median: number): Choice => ({
  id, institute, branchId, median, programme: id, counselling: 'JoSAA', band: 'Safe', seat: 'OPEN', quota: 'AI',
});
const list = [
  choice('a', 'SAMPLE National Institute of Technology', 'civil', 100),
  choice('b', 'SAMPLE Indian Institute of Information Technology', 'cse', 300),
  choice('c', 'SAMPLE National Institute of Technology', 'cse', 200),
];
const ids = (l: Choice[]) => l.map((c) => c.id).join('');

describe('preference list', () => {
  it('moves items and ignores impossible moves', () => {
    expect(move([1, 2, 3], 2, 0)).toEqual([3, 1, 2]);
    expect(move([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
    expect(move([1, 2, 3], 2, 3)).toEqual([1, 2, 3]);
  });

  it('orders by the first priority, then the second', () => {
    expect(ids(suggestOrder(list, { first: 'quiz', second: 'rank', kind: 'NIT' }, ['cse']))).toBe('cba');
    expect(ids(suggestOrder(list, { first: 'type', second: 'quiz', kind: 'IIIT' }, ['cse']))).toBe('bca');
    expect(ids(suggestOrder(list, { first: 'rank', second: 'quiz', kind: 'NIT' }, ['cse']))).toBe('acb');
    expect(ids(list)).toBe('abc'); // the original is not changed
  });

  it('recognises institute types', () => {
    expect(kindOf('Indian Institute of Technology Bombay')).toBe('IIT or IISc');
    expect(kindOf('National Institute of Technology Goa')).toBe('NIT');
    expect(kindOf('Indian Institute of Information Technology, Vadodara')).toBe('IIIT');
    expect(kindOf('Punjab Engineering College, Chandigarh')).toBe('Other');
  });
});