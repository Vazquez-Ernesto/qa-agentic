import { afterAll, describe, expect, it } from 'vitest';
import { HistoryStore } from '../../src/history/history-store.ts';

describe('HistoryStore findings', () => {
  const store = new HistoryStore(':memory:');
  afterAll(() => store.close());

  it('round-trips findings per run', () => {
    store.startRun({ id: 'r1', target: 'saucedemo', startedAt: '2026-11-30T10:00:00.000Z' });
    store.recordFinding({
      runId: 'r1', testTitle: '[firefox] consistency', checkId: 'PRICE', description: 'price',
      expected: '29.99', actual: '60.54 (list)', evidence: ['shot.png'], draftPath: 'draft.json',
    });
    expect(store.findingsFor('r1')).toEqual([
      expect.objectContaining({ checkId: 'PRICE', actual: '60.54 (list)', evidence: ['shot.png'], draftPath: 'draft.json' }),
    ]);
    expect(store.findingsFor('other')).toEqual([]);
  });
});
