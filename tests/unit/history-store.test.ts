import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HistoryStore } from '../../src/history/history-store.ts';

describe('HistoryStore', () => {
  let store: HistoryStore;

  beforeEach(() => {
    store = new HistoryStore(':memory:');
  });

  afterEach(() => {
    store.close();
  });

  it('records runs and returns the most recent first', () => {
    store.startRun({ id: 'run-1', target: 'saucedemo', startedAt: '2026-11-30T10:00:00.000Z' });
    store.startRun({ id: 'run-2', target: 'saucedemo', startedAt: '2026-11-30T11:00:00.000Z' });
    expect(store.listRuns().map((r) => r.id)).toEqual(['run-2', 'run-1']);
  });

  it('round-trips test results with attachments and optional error', () => {
    store.startRun({ id: 'run-1', target: 'saucedemo', startedAt: '2026-11-30T10:00:00.000Z' });
    store.recordResult({ runId: 'run-1', testId: 't1', title: 'passes', status: 'passed', durationMs: 120, attachments: [] });
    store.recordResult({
      runId: 'run-1', testId: 't2', title: 'fails', status: 'failed', durationMs: 300,
      error: 'expected 2 got 1', attachments: ['shot.png', 'console.log'],
    });
    const results = store.resultsFor('run-1');
    expect(results).toHaveLength(2);
    expect(results[0].error).toBeUndefined();
    expect(results[1]).toMatchObject({ status: 'failed', error: 'expected 2 got 1', attachments: ['shot.png', 'console.log'] });
  });

  it('keeps results isolated per run', () => {
    store.startRun({ id: 'run-1', target: 'saucedemo', startedAt: '2026-11-30T10:00:00.000Z' });
    store.startRun({ id: 'run-2', target: 'saucedemo', startedAt: '2026-11-30T11:00:00.000Z' });
    store.recordResult({ runId: 'run-1', testId: 't1', title: 'a', status: 'passed', durationMs: 1, attachments: [] });
    expect(store.resultsFor('run-2')).toEqual([]);
  });
});
