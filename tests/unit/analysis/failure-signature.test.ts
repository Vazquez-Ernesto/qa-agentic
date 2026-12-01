import { describe, expect, it } from 'vitest';
import { failureSignature, isEnvironmentFailure, isFailing, stripAnsi } from '../../../src/analysis/failure-signature.ts';

// Real shape of a Playwright assertion message, colour codes included.
const ASSERTION = 'Error: \u001b[2mexpect(\u001b[22m\u001b[31mreceived\u001b[39m\u001b[2m).\u001b[22mtoBe\u001b[2m(\u001b[22m\u001b[32mexpected\u001b[39m\u001b[2m)\u001b[22m\n\nExpected: \u001b[32m6\u001b[39m\nReceived: \u001b[31m1\u001b[39m';

describe('stripAnsi', () => {
  it('removes terminal colour codes', () => {
    expect(stripAnsi('\u001b[31mred\u001b[39m')).toBe('red');
  });
});

describe('failureSignature', () => {
  it('keeps the first meaningful lines without colours', () => {
    expect(failureSignature(ASSERTION)).toBe('Error: expect(received).toBe(expected) | Expected: 6 | Received: 1');
  });

  it('ignores durations so two equal timeouts match', () => {
    expect(failureSignature('Timeout 5000ms exceeded')).toBe(failureSignature('Timeout 7000ms exceeded'));
  });

  it('keeps values, so different wrong values are different failures', () => {
    expect(failureSignature('Expected: 6\nReceived: 1')).not.toBe(failureSignature('Expected: 6\nReceived: 2'));
  });

  it('labels a missing message instead of returning an empty signature', () => {
    expect(failureSignature(undefined)).toBe('no error message');
  });
});

describe('isEnvironmentFailure', () => {
  it.each([
    '\u001b[31mTest timeout of 30000ms exceeded while running "beforeEach" hook.\u001b[39m',
    'page.goto: net::ERR_CONNECTION_RESET at https://www.saucedemo.com/',
    'page.goto: NS_ERROR_NET_TIMEOUT',
    'read ECONNRESET',
    'Target page, context or browser has been closed',
  ])('flags infrastructure failures: %s', (error) => {
    expect(isEnvironmentFailure(error)).toBe(true);
  });

  it('does not excuse assertion or locator failures', () => {
    expect(isEnvironmentFailure(ASSERTION)).toBe(false);
    expect(isEnvironmentFailure('locator.click: Timeout 5000ms exceeded.')).toBe(false);
    expect(isEnvironmentFailure(undefined)).toBe(false);
  });
});

describe('isFailing', () => {
  it('treats only real failures as failing', () => {
    expect(['failed', 'timedOut', 'interrupted'].every(isFailing)).toBe(true);
    expect(['passed', 'expected-failure', 'skipped', 'unexpected-pass'].some(isFailing)).toBe(false);
  });
});
