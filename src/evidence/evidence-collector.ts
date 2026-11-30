import type { Page, TestInfo } from '@playwright/test';

export interface EvidenceLog {
  console: string[];
  pageErrors: string[];
  blockedNavigations: string[];
}

export function startEvidence(page: Page): EvidenceLog {
  const log: EvidenceLog = { console: [], pageErrors: [], blockedNavigations: [] };
  page.on('console', (msg) => {
    log.console.push(`[${new Date().toISOString()}] [${msg.type()}] ${msg.text()}`);
  });
  page.on('pageerror', (err) => {
    log.pageErrors.push(`[${new Date().toISOString()}] ${err.message}`);
  });
  return log;
}

async function attachText(testInfo: TestInfo, name: string, lines: string[]): Promise<void> {
  if (lines.length === 0) return;
  await testInfo.attach(name, { body: lines.join('\n'), contentType: 'text/plain' });
}

export async function attachEvidence(log: EvidenceLog, testInfo: TestInfo): Promise<void> {
  await attachText(testInfo, 'browser-console.log', log.console);
  await attachText(testInfo, 'page-errors.log', log.pageErrors);
  await attachText(testInfo, 'blocked-navigations.log', log.blockedNavigations);
}
