import { HistoryStore, type FindingRecord } from '../history/history-store.ts';

const store = new HistoryStore();
const runs = store.listRuns(Number(process.argv[2] ?? 5));

if (runs.length === 0) {
  console.log('No runs recorded yet. Run "npm run test:e2e" first.');
}

for (const run of runs) {
  const results = store.resultsFor(run.id);
  const passed = results.filter((r) => r.status === 'passed').length;
  const detected = results.filter((r) => r.status === 'expected-failure').length;
  const problems = results.length - passed - detected;
  console.log(`\nRun ${run.id} | ${run.target} | ${run.startedAt}`);
  console.log(`  ${passed} passed | ${detected} planted defects detected | ${problems} problems | ${results.length} total`);
  for (const r of results) {
    console.log(`  [${r.status.padEnd(16)}] ${r.title} (${r.durationMs} ms)`);
  }
  printFindings(store.findingsFor(run.id));
}

function printFindings(findings: FindingRecord[]): void {
  if (findings.length === 0) return;
  console.log(`  Findings (${findings.length}):`);
  for (const f of findings) {
    console.log(`    ${f.checkId} ${f.testTitle}\n      expected: ${f.expected}\n      actual:   ${f.actual}`);
    console.log(`      draft:    ${f.draftPath}\n      evidence: ${f.evidence.join(', ')}`);
  }
}

store.close();
