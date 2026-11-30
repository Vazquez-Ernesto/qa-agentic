import { test as base, type TestInfo } from '@playwright/test';
import { loadTargets } from '../src/governance/policy.ts';
import { installNavigationGuard } from '../src/governance/navigation-guard.ts';
import { attachEvidence, startEvidence, type EvidenceLog } from '../src/evidence/evidence-collector.ts';
import { HistoryStore } from '../src/history/history-store.ts';
import { outcomeOf } from '../src/history/outcome.ts';
import { FunctionalValidator } from '../src/validation/functional-validator.ts';

function recordHistory(testInfo: TestInfo): void {
  const runId = process.env.QA_RUN_ID;
  if (!runId) return;
  const store = new HistoryStore();
  store.recordResult({
    runId,
    testId: testInfo.testId,
    title: `[${testInfo.project.name}] ${testInfo.titlePath.slice(1).join(' > ')}`,
    status: outcomeOf(testInfo.status, testInfo.expectedStatus),
    durationMs: testInfo.duration,
    error: testInfo.error?.message,
    attachments: testInfo.attachments.map((a) => a.path ?? a.name),
  });
  store.close();
}

export const test = base.extend<{ evidence: EvidenceLog; validator: FunctionalValidator }>({
  validator: async ({ page }, use, testInfo) => {
    const validator = new FunctionalValidator(page, testInfo);
    await use(validator);
    await validator.finish();
  },
  evidence: [
    async ({ page }, use, testInfo) => {
      const log = startEvidence(page);
      await installNavigationGuard(page, loadTargets(), log);
      await use(log);
      await attachEvidence(log, testInfo);
      recordHistory(testInfo);
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
