import { describe, expect, it } from 'vitest';
import { formatDate, formatDuration, healthPercent, niceMax, statusTone } from '../../../dashboard/src/lib/format.ts';

describe('healthPercent', () => {
  it('counts detected planted defects as healthy behaviour', () => {
    expect(healthPercent({ passed: 44, plantedDetected: 6, total: 50 })).toBe(100);
    expect(healthPercent({ passed: 43, plantedDetected: 6, total: 50 })).toBe(98);
  });

  it('returns 0 for an empty run instead of NaN', () => {
    expect(healthPercent({ passed: 0, plantedDetected: 0, total: 0 })).toBe(0);
  });
});

describe('formatDuration', () => {
  it('uses ms below a second and seconds above', () => {
    expect(formatDuration(850)).toBe('850 ms');
    expect(formatDuration(53600)).toBe('53.6 s');
  });
});

describe('formatDate', () => {
  it('is deterministic (UTC)', () => {
    expect(formatDate('2026-12-01T23:03:14.297Z')).toBe('01 Dec, 23:03 UTC');
    expect(formatDate('2026-12-02T02:48:00.000Z', 'es-AR')).toMatch(/02:48 UTC$/);
  });
});

describe('statusTone', () => {
  it.each([
    ['passed', 'good'], ['expected-failure', 'detected'], ['skipped', 'neutral'],
    ['failed', 'critical'], ['timedOut', 'critical'], ['unexpected-pass', 'critical'],
  ])('%s -> %s', (status, tone) => {
    expect(statusTone(status)).toBe(tone);
  });
});

describe('niceMax', () => {
  it('rounds up to the step and never returns 0', () => {
    expect(niceMax(50)).toBe(50);
    expect(niceMax(51)).toBe(60);
    expect(niceMax(0)).toBe(10);
  });
});
