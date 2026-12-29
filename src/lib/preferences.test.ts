import { describe, expect, it } from 'vitest';
import { move } from './preferences';

describe('preference list', () => {
  it('moves items and ignores impossible moves', () => {
    expect(move([1, 2, 3], 2, 0)).toEqual([3, 1, 2]);
    expect(move([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
    expect(move([1, 2, 3], 2, 3)).toEqual([1, 2, 3]);
  });
});