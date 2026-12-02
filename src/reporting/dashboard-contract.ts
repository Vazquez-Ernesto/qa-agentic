// Data published for the dashboard. Types only: shared by the Node exporter and the browser app.
// Public by design: no local paths, no evidence files, no personal data. SauceDemo results only.

import type { Category } from '../analysis/category.ts';
import type { RunCounts } from '../history/summary.ts';

export interface RunSummary extends RunCounts {
  id: string;
  target: string;
  startedAt: string;
}

export interface ResultRow {
  browser: string;
  name: string;
  status: string;
  durationMs: number;
}

export interface VerdictRow {
  browser: string;
  name: string;
  category: Category;
  reason: string;
  nextAction: string;
  failedRuns: number;
  observedRuns: number;
  lastError?: string;
}

export interface FindingRow {
  checkId: string;
  description: string;
  expected: string;
  actual: string;
}

export interface DashboardData {
  schemaVersion: 1;
  generatedAt: string;
  /** Runs shown in the trend, oldest first. */
  runs: RunSummary[];
  latest?: { runId: string; startedAt: string; results: ResultRow[]; findings: FindingRow[] };
  verdicts: VerdictRow[];
  analyzedRuns: number;
}
