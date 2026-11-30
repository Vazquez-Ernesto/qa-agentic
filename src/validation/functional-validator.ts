import { writeFileSync } from 'node:fs';
import { relative } from 'node:path';
import { expect, type Page, type TestInfo } from '@playwright/test';
import { HistoryStore, type FindingRecord } from '../history/history-store.ts';
import type { CheckResult } from './consistency.ts';
import { draftFromCheck, osName } from './bug-draft.ts';

export interface VerifyContext {
  area: string;
  steps: string[];
  preconditions?: string;
}

const toRepoPath = (path: string): string => relative(process.cwd(), path).replace(/\\/g, '/');

/**
 * Records every check, never stops at the first failure (soft assertions),
 * and turns each failure into evidence + a SQLite finding + a linted bug-report draft.
 */
export class FunctionalValidator {
  readonly results: CheckResult[] = [];
  readonly findings: FindingRecord[] = [];
  private readonly page: Page;
  private readonly testInfo: TestInfo;

  constructor(page: Page, testInfo: TestInfo) {
    this.page = page;
    this.testInfo = testInfo;
  }

  async verify(result: CheckResult, ctx: VerifyContext): Promise<void> {
    this.results.push(result);
    if (!result.passed) await this.recordFailure(result, ctx);
    expect.soft(result.passed, `${result.checkId}: expected ${result.expected}; ${result.actual}`).toBe(true);
  }

  private async recordFailure(result: CheckResult, ctx: VerifyContext): Promise<void> {
    const shot = this.testInfo.outputPath(`${result.checkId}.png`);
    await this.page.screenshot({ path: shot, fullPage: true });
    const evidence = [toRepoPath(shot)];
    const environment = `${osName()} - ${this.testInfo.project.name}`;
    const draft = draftFromCheck(result, { os: osName(), environment, evidence, ...ctx });
    const draftPath = this.testInfo.outputPath(`bug-draft-${result.checkId}.json`);
    writeFileSync(draftPath, JSON.stringify(draft, null, 2));
    this.findings.push({
      runId: process.env.QA_RUN_ID ?? 'local',
      testTitle: `[${this.testInfo.project.name}] ${this.testInfo.titlePath.slice(1).join(' > ')}`,
      checkId: result.checkId, description: result.description,
      expected: result.expected, actual: result.actual, evidence, draftPath: toRepoPath(draftPath),
    });
  }

  async finish(): Promise<void> {
    if (this.results.length === 0) return;
    await this.testInfo.attach('functional-checks.json', {
      body: JSON.stringify(this.results, null, 2),
      contentType: 'application/json',
    });
    if (this.findings.length === 0 || !process.env.QA_RUN_ID) return;
    const store = new HistoryStore();
    for (const finding of this.findings) store.recordFinding(finding);
    store.close();
  }
}
