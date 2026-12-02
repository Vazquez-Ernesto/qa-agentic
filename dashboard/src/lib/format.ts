// Pure helpers: no React, no DOM. Unit tested in tests/unit/dashboard/format.test.ts.
import type { Category } from '../../../src/analysis/category.ts';
import type { RunSummary } from '../../../src/reporting/dashboard-contract.ts';

/** Share of tests that behaved as expected: passed, or a planted defect that was detected. */
export function healthPercent(run: Pick<RunSummary, 'passed' | 'plantedDetected' | 'total'>): number {
  if (run.total === 0) return 0;
  return Math.round(((run.passed + run.plantedDetected) / run.total) * 1000) / 10;
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms} ms`;
  return `${(ms / 1000).toFixed(1)} s`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC',
  }) + ' UTC';
}

export const CATEGORY_LABEL: Record<Category, string> = {
  'product-defect-candidate': 'Product defect candidate',
  'planted-defect-lost': 'Planted defect lost',
  flaky: 'Flaky',
  environment: 'Environment',
  'insufficient-evidence': 'Insufficient evidence',
};

export type StatusTone = 'good' | 'detected' | 'critical' | 'neutral';

export function statusTone(status: string): StatusTone {
  if (status === 'passed') return 'good';
  if (status === 'expected-failure') return 'detected';
  if (status === 'skipped') return 'neutral';
  return 'critical';
}

export const STATUS_LABEL: Record<StatusTone, string> = {
  good: 'Passed',
  detected: 'Planted defect detected',
  critical: 'Problem',
  neutral: 'Skipped',
};

/** Round the axis maximum up to a multiple of `step` so gridlines land on whole numbers. */
export function niceMax(value: number, step = 10): number {
  return Math.max(step, Math.ceil(value / step) * step);
}
