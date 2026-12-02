import { useMemo, useState } from 'react';
import type { ResultRow } from '../../../src/reporting/dashboard-contract.ts';
import { formatDate, formatDuration, STATUS_LABEL, statusTone, type StatusTone } from '../lib/format.ts';

const ICON: Record<StatusTone, string> = { good: '✓', detected: '◆', critical: '✕', neutral: '–' };
type Filter = 'all' | StatusTone;

export function LatestResults({ results, startedAt }: { results: ResultRow[]; startedAt: string }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [browser, setBrowser] = useState('all');
  const browsers = useMemo(() => [...new Set(results.map((r) => r.browser))].sort(), [results]);
  const visible = results.filter((r) => (filter === 'all' || statusTone(r.status) === filter) && (browser === 'all' || r.browser === browser));
  return (
    <section className="card" aria-labelledby="results-title">
      <h2 id="results-title">Latest run · {formatDate(startedAt)}</h2>
      <div className="filters">
        <label>Status{' '}
          <select value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
            <option value="all">All ({results.length})</option>
            {(['good', 'detected', 'critical'] as const).map((tone) => (
              <option key={tone} value={tone}>{STATUS_LABEL[tone]} ({results.filter((r) => statusTone(r.status) === tone).length})</option>
            ))}
          </select>
        </label>
        <label>Browser{' '}
          <select value={browser} onChange={(e) => setBrowser(e.target.value)}>
            <option value="all">All</option>
            {browsers.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </label>
      </div>
      <ResultsTable rows={visible} />
    </section>
  );
}

function ResultsTable({ rows }: { rows: ResultRow[] }) {
  if (rows.length === 0) return <p className="empty">No tests match these filters.</p>;
  return (
    <div className="table-scroll">
      <table>
        <thead><tr><th>Status</th><th>Test</th><th>Browser</th><th className="num">Duration</th></tr></thead>
        <tbody>
          {rows.map((r) => {
            const tone = statusTone(r.status);
            return (
              <tr key={`${r.browser}-${r.name}`}>
                <td>
                  <span className={`status status--${tone}`} title={STATUS_LABEL[tone]}>
                    <span aria-hidden="true">{ICON[tone]}</span> <span className="status__label">{STATUS_LABEL[tone]}</span>
                  </span>
                </td>
                <td>{r.name}</td>
                <td><span className="chip">{r.browser}</span></td>
                <td className="num">{formatDuration(r.durationMs)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
