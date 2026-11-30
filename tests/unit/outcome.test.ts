import { describe, expect, it } from 'vitest';
import { outcomeOf } from '../../src/history/outcome.ts';

describe('outcomeOf', () => {
  it.each([
    ['passed', 'passed', 'passed'],
    ['failed', 'passed', 'failed'],
    ['failed', 'failed', 'expected-failure'],
    ['passed', 'failed', 'unexpected-pass'],
    ['timedOut', 'passed', 'timedOut'],
    ['skipped', 'skipped', 'skipped'],
  ])('status %s with expected %s → %s', (status, expected, outcome) => {
    expect(outcomeOf(status, expected)).toBe(outcome);
  });

  it('returns unknown when the status is missing', () => {
    expect(outcomeOf(undefined, 'passed')).toBe('unknown');
  });
});
