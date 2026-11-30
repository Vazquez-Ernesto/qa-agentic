import { describe, expect, it } from 'vitest';
import { checkConsistency, checkSum, majorityValue, type Observation } from '../../../src/validation/consistency.ts';

const obs = (source: string, value: number | string): Observation => ({ source, value });

describe('majorityValue', () => {
  it('picks the value shown by most views', () => {
    expect(majorityValue([obs('list', 60.54), obs('detail', 29.99), obs('cart', 29.99)])).toBe(29.99);
  });

  it('falls back to the first observation on a tie', () => {
    expect(majorityValue([obs('a', 1), obs('b', 2)])).toBe(1);
  });
});

describe('checkConsistency', () => {
  it('passes when every view shows the same value', () => {
    const result = checkConsistency('C1', 'price', [obs('list', 29.99), obs('cart', 29.99)]);
    expect(result).toMatchObject({ passed: true, actual: 'all views match' });
  });

  it('blames the outlier, not the majority', () => {
    const result = checkConsistency('C1', 'price', [obs('list', 60.54), obs('detail', 29.99), obs('cart', 29.99)]);
    expect(result.passed).toBe(false);
    expect(result.expected).toBe('29.99 in every view (shown by detail, cart)');
    expect(result.actual).toBe('60.54 (list)');
  });

  it('tolerates sub-cent floating point noise but not a real cent', () => {
    expect(checkConsistency('C', 'p', [obs('a', 0.1 + 0.2), obs('b', 0.3)]).passed).toBe(true);
    expect(checkConsistency('C', 'p', [obs('a', 0.3), obs('b', 0.31)]).passed).toBe(false);
  });

  it('compares strings exactly', () => {
    expect(checkConsistency('C', 'name', [obs('a', 'Backpack'), obs('b', 'backpack')]).passed).toBe(false);
  });

  it('refuses fewer than two observations (no vacuous pass)', () => {
    expect(() => checkConsistency('C', 'p', [obs('a', 1)])).toThrow(/at least two/);
  });
});

describe('checkSum', () => {
  it('passes when the total equals the sum of its parts', () => {
    expect(checkSum('S', 'total', [obs('item', 29.99), obs('tax', 2.4)], obs('total', 32.39)).passed).toBe(true);
  });

  it('fails and explains when the total does not add up', () => {
    const result = checkSum('S', 'total', [obs('item', 29.99), obs('tax', 2.4)], obs('total', 33));
    expect(result).toMatchObject({ passed: false, expected: '32.39 (sum of item + tax)', actual: '33 (total)' });
  });

  it('refuses an empty list of parts (no vacuous pass)', () => {
    expect(() => checkSum('S', 'total', [], obs('total', 0))).toThrow(/at least one part/);
  });
});
