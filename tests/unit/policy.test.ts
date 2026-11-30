import { describe, expect, it } from 'vitest';
import { assertAuthorized, isAuthorized, loadTargets, PolicyViolationError, type TargetsConfig } from '../../src/governance/policy.ts';

const config: TargetsConfig = {
  authorizedTargets: [
    { name: 'saucedemo', baseUrl: 'https://www.saucedemo.com', purpose: 'practice', automationAllowed: true },
    { name: 'paused', baseUrl: 'https://paused.example.org', purpose: 'practice', automationAllowed: false },
  ],
  blockedHosts: ['utest.com', 'applause.com'],
};

describe('assertAuthorized', () => {
  it('returns the target for an allowlisted host', () => {
    expect(assertAuthorized('https://www.saucedemo.com/inventory.html', config).name).toBe('saucedemo');
  });

  it('blocks a blocked host and its subdomains', () => {
    expect(() => assertAuthorized('https://utest.com', config)).toThrow(PolicyViolationError);
    expect(() => assertAuthorized('https://platform.utest.com/dashboard', config)).toThrow(/Blocked host/);
  });

  it('does not treat look-alike domains as subdomains', () => {
    expect(() => assertAuthorized('https://notutest.com', config)).toThrow(/not in the authorized/);
  });

  it('rejects hosts that are not allowlisted', () => {
    expect(() => assertAuthorized('https://example.com', config)).toThrow(/not in the authorized/);
  });

  it('rejects allowlisted targets with automation disabled', () => {
    expect(() => assertAuthorized('https://paused.example.org', config)).toThrow(/disabled/);
  });
});

describe('isAuthorized', () => {
  it('mirrors assertAuthorized as a boolean', () => {
    expect(isAuthorized('https://www.saucedemo.com', config)).toBe(true);
    expect(isAuthorized('https://platform.utest.com', config)).toBe(false);
  });
});

describe('shipped config/targets.json', () => {
  it('never authorizes uTest or Applause', () => {
    const shipped = loadTargets();
    for (const url of ['https://www.utest.com', 'https://platform.utest.com', 'https://applause.com']) {
      expect(isAuthorized(url, shipped)).toBe(false);
    }
  });
});
