import type { TestResultRecord } from '../history/history-store.ts';
import { failureSignature, isEnvironmentFailure, isFailing } from './failure-signature.ts';

export type Category =
  | 'product-defect-candidate'
  | 'flaky'
  | 'environment'
  | 'planted-defect-lost'
  | 'insufficient-evidence';

/** Attempts of one test, grouped per run (retries stay inside their run), oldest run first. */
export interface TestHistory {
  testId: string;
  title: string;
  runs: TestResultRecord[][];
}

export interface Verdict {
  testId: string;
  title: string;
  category: Category;
  reason: string;
  observedRuns: number;
  failedRuns: number;
  lastError?: string;
  evidence: string[];
}

/** A single failing run is never enough to call something a product defect. */
export const MIN_CONSISTENT_RUNS = 2;

const PRIORITY: readonly Category[] = [
  'product-defect-candidate', 'planted-defect-lost', 'flaky', 'environment', 'insufficient-evidence',
];

export const NEXT_ACTION: Record<Category, string> = {
  'product-defect-candidate': 'Reproduce it by hand 3 times, then write the report and run npm run lint:report.',
  'planted-defect-lost': 'The known defect no longer reproduces: verify by hand and update or remove test.fail().',
  flaky: 'Fix the test (waits, oracle, data) before trusting it. Do not report it as a product defect.',
  environment: 'Re-run and check network, machine load and site status. Not a product defect.',
  'insufficient-evidence': 'Re-run the spec (npx playwright test <file> --repeat-each=3) to gather evidence.',
};

/** Expects results in chronological order (as returned by HistoryStore.recentResults). */
export function groupByTest(results: TestResultRecord[]): TestHistory[] {
  const byTest = new Map<string, TestHistory>();
  for (const result of results) {
    const history = byTest.get(result.testId) ?? { testId: result.testId, title: result.title, runs: [] };
    const currentRun = history.runs.at(-1);
    if (currentRun?.[0].runId === result.runId) currentRun.push(result);
    else history.runs.push([result]);
    history.title = result.title;
    byTest.set(result.testId, history);
  }
  return [...byTest.values()];
}

/** Returns undefined for healthy tests: nothing to analyze. */
export function classify(history: TestHistory): Verdict | undefined {
  const attempts = history.runs.flat();
  const last = attempts.at(-1);
  if (!last) return undefined;
  if (last.status === 'unexpected-pass') {
    return verdict(history, 'planted-defect-lost', 'A test.fail() test passed: the planted defect did not reproduce.');
  }
  if (!isFailing(last.status)) {
    return recovered(attempts) ? verdict(history, 'flaky', 'Failed and later passed with the same code.') : undefined;
  }
  return classifyFailure(history, last);
}

function classifyFailure(history: TestHistory, last: TestResultRecord): Verdict {
  if (isEnvironmentFailure(last.error)) {
    return verdict(history, 'environment', 'Infrastructure failure (timeout, network or browser), not an assertion.');
  }
  const streak = failingStreak(history.runs);
  const consistent = new Set(streak.map((r) => failureSignature(r.error))).size === 1;
  if (streak.length >= MIN_CONSISTENT_RUNS && consistent) {
    return verdict(history, 'product-defect-candidate', `Failed the same way in the last ${streak.length} runs.`);
  }
  if (recovered(history.runs.flat())) {
    return verdict(history, 'flaky', 'Alternates between passing and failing across runs.');
  }
  const why = consistent ? `Failed in ${streak.length} run(s)` : 'Fails with different errors';
  return verdict(history, 'insufficient-evidence', `${why}; needs ${MIN_CONSISTENT_RUNS} consistent failing runs.`);
}

/** Final attempts of the consecutive failing runs, counted back from the latest run. */
function failingStreak(runs: TestResultRecord[][]): TestResultRecord[] {
  const streak: TestResultRecord[] = [];
  for (const run of [...runs].reverse()) {
    const final = run.at(-1);
    if (!final || !isFailing(final.status)) break;
    streak.push(final);
  }
  return streak;
}

function recovered(attempts: TestResultRecord[]): boolean {
  const firstFailure = attempts.findIndex((a) => isFailing(a.status));
  return firstFailure >= 0 && attempts.slice(firstFailure + 1).some((a) => a.status === 'passed');
}

function verdict(history: TestHistory, category: Category, reason: string): Verdict {
  const failures = history.runs.flat().filter((a) => isFailing(a.status) || a.status === 'unexpected-pass');
  const lastFailure = failures.at(-1);
  return {
    testId: history.testId,
    title: history.title,
    category,
    reason,
    observedRuns: history.runs.length,
    failedRuns: history.runs.filter((run) => run.some((a) => isFailing(a.status))).length,
    lastError: lastFailure?.error === undefined ? undefined : failureSignature(lastFailure.error),
    evidence: lastFailure?.attachments ?? [],
  };
}

export function analyze(results: TestResultRecord[]): Verdict[] {
  return groupByTest(results)
    .map(classify)
    .filter((v): v is Verdict => v !== undefined)
    .sort((a, b) => PRIORITY.indexOf(a.category) - PRIORITY.indexOf(b.category));
}
