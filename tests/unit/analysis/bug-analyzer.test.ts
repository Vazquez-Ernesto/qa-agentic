import { describe, expect, it } from 'vitest';
import { analyze, classify, groupByTest, NEXT_ACTION } from '../../../src/analysis/bug-analyzer.ts';
import type { TestResultRecord } from '../../../src/history/history-store.ts';

const WRONG_TOTAL = 'Error: expect(received).toBe(expected)\n\nExpected: 6\nReceived: 1';
const TIMEOUT = 'Test timeout of 30000ms exceeded.';

function attempt(runId: string, status: string, error?: string, testId = 't1'): TestResultRecord {
  return { runId, testId, title: `[chromium] ${testId}`, status, durationMs: 10, error, attachments: [`${runId}.png`] };
}

type Attempt = [status: string, error?: string];

/** A run with a single failing attempt. */
const fail = (error: string, status = 'failed'): Attempt[] => [[status, error]];

/** One test, one entry per run: a status string, or the attempts (retries) inside that run. */
function historyOf(...runs: (string | Attempt[])[]): TestResultRecord[] {
  return runs.flatMap((run, i) => {
    const attempts = typeof run === 'string' ? [[run]] : run;
    return attempts.map(([status, error]) => attempt(`r${i + 1}`, status, error));
  });
}

const categoryOf = (results: TestResultRecord[]) => analyze(results)[0]?.category;

describe('groupByTest', () => {
  it('keeps retries inside their run and runs in order', () => {
    const [history] = groupByTest(historyOf('passed', [['failed', WRONG_TOTAL], ['passed']]));
    expect(history.runs.map((run) => run.map((a) => a.status))).toEqual([['passed'], ['failed', 'passed']]);
  });

  it('separates tests', () => {
    const results = [attempt('r1', 'passed', undefined, 'a'), attempt('r1', 'passed', undefined, 'b')];
    expect(groupByTest(results).map((h) => h.testId)).toEqual(['a', 'b']);
  });
});

describe('classify', () => {
  it('ignores healthy tests and detected planted defects', () => {
    expect(analyze(historyOf('passed', 'passed'))).toEqual([]);
    expect(analyze(historyOf('expected-failure', 'expected-failure'))).toEqual([]);
    expect(classify({ testId: 'x', title: 'x', runs: [] })).toBeUndefined();
  });

  it('calls a consistent failure across runs a product-defect candidate', () => {
    const [verdict] = analyze(historyOf('passed', fail(WRONG_TOTAL), fail(WRONG_TOTAL)));
    expect(verdict).toMatchObject({ category: 'product-defect-candidate', observedRuns: 3, failedRuns: 2, evidence: ['r3.png'] });
    expect(verdict.lastError).toBe('Error: expect(received).toBe(expected) | Expected: 6 | Received: 1');
  });

  it('never calls a single failing run a product defect', () => {
    expect(categoryOf(historyOf('passed', fail(WRONG_TOTAL)))).toBe('insufficient-evidence');
  });

  it('does not trust a streak that fails with different errors', () => {
    const [verdict] = analyze(historyOf(fail(WRONG_TOTAL), fail('Expected: 6\nReceived: 2')));
    expect(verdict.category).toBe('insufficient-evidence');
    expect(verdict.reason).toMatch(/different errors/);
  });

  it('marks a test that passed on retry as flaky', () => {
    expect(categoryOf(historyOf([['failed', WRONG_TOTAL], ['passed']]))).toBe('flaky');
  });

  it('marks a test that alternates across runs as flaky', () => {
    expect(categoryOf(historyOf(fail(WRONG_TOTAL), 'passed', fail(WRONG_TOTAL)))).toBe('flaky');
  });

  it('blames the environment for infrastructure failures, even when repeated', () => {
    expect(categoryOf(historyOf(fail(TIMEOUT, 'timedOut'), fail(TIMEOUT, 'timedOut')))).toBe('environment');
  });

  it('reports a planted defect that stopped reproducing', () => {
    expect(categoryOf(historyOf('expected-failure', 'unexpected-pass'))).toBe('planted-defect-lost');
  });
});

describe('analyze', () => {
  it('lists product-defect candidates first', () => {
    const flaky = historyOf([['failed', WRONG_TOTAL], ['passed']]).map((a) => ({ ...a, testId: 'flaky' }));
    const defect = historyOf(fail(WRONG_TOTAL), fail(WRONG_TOTAL)).map((a) => ({ ...a, testId: 'defect' }));
    expect(analyze([...flaky, ...defect]).map((v) => v.category)).toEqual(['product-defect-candidate', 'flaky']);
  });

  it('has a next action for every category', () => {
    expect(Object.values(NEXT_ACTION).every((action) => action.length > 0)).toBe(true);
  });
});
