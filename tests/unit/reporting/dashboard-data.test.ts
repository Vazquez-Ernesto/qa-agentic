import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HistoryStore } from '../../../src/history/history-store.ts';
import { summarize } from '../../../src/history/summary.ts';
import { buildDashboardData, splitTitle } from '../../../src/reporting/dashboard-data.ts';

const LOCAL_SHOT = 'C:\\Users\\someone\\agentic-qa\\test-results\\cart\\test-failed-1.png';

function seedRun(store: HistoryStore, id: string, hour: string, status: string, error?: string): void {
  store.startRun({ id, target: 'saucedemo', startedAt: `2026-12-01T${hour}:00:00.000Z` });
  store.recordResult({ runId: id, testId: 'cart', title: '[firefox] Cart > badge', status, durationMs: 1234.6, error, attachments: [LOCAL_SHOT] });
  store.recordResult({ runId: id, testId: 'planted', title: '[chromium] Defects > sort', status: 'expected-failure', durationMs: 10, attachments: [] });
}

describe('summarize', () => {
  it('counts planted defects as detections, not problems', () => {
    expect(summarize([{ status: 'passed' }, { status: 'expected-failure' }, { status: 'timedOut' }])).toEqual({
      passed: 1, plantedDetected: 1, problems: 1, total: 3,
    });
  });
});

describe('splitTitle', () => {
  it('separates the browser project from the test name', () => {
    expect(splitTitle('[firefox] Cart > badge counts added items')).toEqual({ browser: 'firefox', name: 'Cart > badge counts added items' });
  });

  it('keeps titles without a browser prefix', () => {
    expect(splitTitle('plain title')).toEqual({ browser: 'unknown', name: 'plain title' });
  });
});

describe('buildDashboardData', () => {
  let store: HistoryStore;
  beforeEach(() => { store = new HistoryStore(':memory:'); });
  afterEach(() => store.close());

  it('lists runs oldest first and details the latest one', () => {
    seedRun(store, 'r2', '11', 'passed');
    seedRun(store, 'r1', '10', 'passed');
    const data = buildDashboardData(store, 30, new Date('2026-12-01T12:00:00.000Z'));
    expect(data.runs.map((r) => r.id)).toEqual(['r1', 'r2']);
    expect(data.runs[1]).toMatchObject({ passed: 1, plantedDetected: 1, problems: 0, total: 2 });
    expect(data.latest?.runId).toBe('r2');
    expect(data.latest?.results[0]).toEqual({ browser: 'firefox', name: 'Cart > badge', status: 'passed', durationMs: 1235 });
    expect(data.generatedAt).toBe('2026-12-01T12:00:00.000Z');
  });

  it('includes BugAnalyzer verdicts with their next action', () => {
    seedRun(store, 'r1', '10', 'failed', 'Expected: 3\nReceived: 2');
    seedRun(store, 'r2', '11', 'failed', 'Expected: 3\nReceived: 2');
    const [verdict] = buildDashboardData(store, 30).verdicts;
    expect(verdict).toMatchObject({ browser: 'firefox', category: 'product-defect-candidate', failedRuns: 2 });
    expect(verdict.nextAction).toMatch(/Reproduce/);
  });

  it('never publishes local evidence paths', () => {
    seedRun(store, 'r1', '10', 'failed', 'boom');
    seedRun(store, 'r2', '11', 'failed', 'boom');
    expect(JSON.stringify(buildDashboardData(store, 30))).not.toContain('test-failed-1.png');
  });

  it('handles an empty history', () => {
    expect(buildDashboardData(store, 30)).toMatchObject({ runs: [], latest: undefined, verdicts: [], analyzedRuns: 0 });
  });
});
