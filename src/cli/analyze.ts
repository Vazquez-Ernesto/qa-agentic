import { HistoryStore } from '../history/history-store.ts';
import { analyze, NEXT_ACTION, type Category, type Verdict } from '../analysis/bug-analyzer.ts';

const runLimit = Number(process.argv[2] ?? 10);
if (Number.isInteger(runLimit) && runLimit >= 1) {
  report(runLimit);
} else {
  console.error(`Usage: npm run analyze -- [runs]. "runs" must be a positive integer, got "${process.argv[2]}".`);
  // exitCode instead of process.exit(): exiting with a pending stdout write crashes libuv on Windows.
  process.exitCode = 1;
}

function report(limit: number): void {
  const store = new HistoryStore();
  const runsAnalyzed = store.listRuns(limit).length;
  const verdicts = analyze(store.recentResults(limit));
  store.close();
  console.log(`BugAnalyzer | ${runsAnalyzed} run(s) analyzed | ${verdicts.length} test(s) need attention`);
  if (runsAnalyzed === 0) console.log('No runs recorded yet. Run "npm run test:e2e" first.');
  for (const [category, group] of groupByCategory(verdicts)) {
    console.log(`\n${category.toUpperCase()} (${group.length})\n  Next action: ${NEXT_ACTION[category]}`);
    for (const verdict of group) printVerdict(verdict);
  }
}

function groupByCategory(list: Verdict[]): Map<Category, Verdict[]> {
  const groups = new Map<Category, Verdict[]>();
  for (const verdict of list) groups.set(verdict.category, [...(groups.get(verdict.category) ?? []), verdict]);
  return groups;
}

function printVerdict(verdict: Verdict): void {
  console.log(`  - ${verdict.title}`);
  console.log(`      why:      ${verdict.reason} (failed in ${verdict.failedRuns}/${verdict.observedRuns} runs)`);
  if (verdict.lastError) console.log(`      error:    ${verdict.lastError}`);
  if (verdict.evidence.length > 0) console.log(`      evidence: ${verdict.evidence.join(', ')}`);
}
