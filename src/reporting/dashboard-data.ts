import { analyze, NEXT_ACTION, type Verdict } from '../analysis/bug-analyzer.ts';
import type { FindingRecord, HistoryStore, RunRecord, TestResultRecord } from '../history/history-store.ts';
import { summarize } from '../history/summary.ts';
import type { DashboardData, FindingRow, ResultRow, RunSummary, VerdictRow } from './dashboard-contract.ts';

/** Same window the BugAnalyzer CLI uses by default. */
export const ANALYZED_RUNS = 10;

/** Titles are recorded as "[browser] Suite > test". */
export function splitTitle(title: string): { browser: string; name: string } {
  const match = /^\[([^\]]+)\]\s*(.*)$/.exec(title);
  return match ? { browser: match[1], name: match[2] } : { browser: 'unknown', name: title };
}

export function buildDashboardData(store: HistoryStore, runLimit: number, now = new Date()): DashboardData {
  const runs = store.listRuns(runLimit).reverse();
  const latestRun = runs.at(-1);
  const analyzedRuns = Math.min(ANALYZED_RUNS, runs.length);
  return {
    schemaVersion: 1,
    generatedAt: now.toISOString(),
    runs: runs.map((run) => toRunSummary(run, store.resultsFor(run.id))),
    latest: latestRun && toLatest(latestRun, store),
    verdicts: analyze(store.recentResults(analyzedRuns)).map(toVerdictRow),
    analyzedRuns,
  };
}

function toRunSummary(run: RunRecord, results: TestResultRecord[]): RunSummary {
  return { id: run.id, target: run.target, startedAt: run.startedAt, ...summarize(results) };
}

function toLatest(run: RunRecord, store: HistoryStore): DashboardData['latest'] {
  const results: ResultRow[] = store.resultsFor(run.id).map((r) => ({
    ...splitTitle(r.title), status: r.status, durationMs: Math.round(r.durationMs),
  }));
  return { runId: run.id, startedAt: run.startedAt, results, findings: store.findingsFor(run.id).map(toFindingRow) };
}

function toFindingRow(finding: FindingRecord): FindingRow {
  return { checkId: finding.checkId, description: finding.description, expected: finding.expected, actual: finding.actual };
}

/** Evidence paths are left out on purpose: they are local files, meaningless (and private) once published. */
function toVerdictRow(verdict: Verdict): VerdictRow {
  return {
    ...splitTitle(verdict.title),
    category: verdict.category,
    reason: verdict.reason,
    nextAction: NEXT_ACTION[verdict.category],
    failedRuns: verdict.failedRuns,
    observedRuns: verdict.observedRuns,
    lastError: verdict.lastError,
  };
}
