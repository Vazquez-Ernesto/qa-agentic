import { describe, expect, it } from 'vitest';
import { draftFromCheck, osName } from '../../../src/validation/bug-draft.ts';
import { checkConsistency } from '../../../src/validation/consistency.ts';
import { lintBugReport } from '../../../src/reporting/bug-report.ts';

describe('osName', () => {
  it.each([['win32', 'Windows'], ['darwin', 'macOS'], ['linux', 'Linux'], ['aix', 'aix']])('%s → %s', (platform, name) => {
    expect(osName(platform)).toBe(name);
  });
});

describe('draftFromCheck', () => {
  const failed = checkConsistency('PRICE', 'backpack price across views', [
    { source: 'list', value: 60.54 }, { source: 'detail', value: 29.99 }, { source: 'cart', value: 29.99 },
  ]);
  const draft = draftFromCheck(failed, {
    os: 'Windows', environment: 'Windows - firefox', area: 'Inventory',
    steps: ['Open https://www.saucedemo.com', 'Click on the product name'], evidence: ['shot.png'],
  });

  it('builds a uTest-style title from OS, area and check', () => {
    expect(draft.title).toBe('Windows - Inventory - Backpack price across views is inconsistent');
  });

  it('is honest about being a single unverified observation', () => {
    expect(draft.frequency).toBe('Once');
    expect(draft.reproducibility).toMatch(/Pending human reproduction/);
  });

  it('passes the repository bug-report linter', () => {
    expect(lintBugReport(draft)).toEqual([]);
  });
});
