import type { FullConfig } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { assertAuthorized, loadTargets } from '../src/governance/policy.ts';
import { HistoryStore } from '../src/history/history-store.ts';

/**
 * Governance gate: the whole run aborts before any browser opens
 * if the configured baseURL is not an authorized target.
 */
export default function globalSetup(config: FullConfig): void {
  const baseURL = config.projects[0]?.use.baseURL;
  if (!baseURL) throw new Error('baseURL is required to evaluate authorization.');
  const target = assertAuthorized(baseURL, loadTargets());

  const runId = randomUUID();
  const store = new HistoryStore();
  store.startRun({ id: runId, target: target.name, startedAt: new Date().toISOString() });
  store.close();
  process.env.QA_RUN_ID = runId;
}
