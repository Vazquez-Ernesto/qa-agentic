import { useMemo, useState } from 'react';
import type { ResultRow } from '../../../src/reporting/dashboard-contract.ts';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { formatDate, formatDuration, statusTone, type StatusTone } from '../lib/format.ts';

const ICON: Record<StatusTone, string> = { good: '✓', detected: '◆', critical: '✕', neutral: '–' };
type Filter = 'all' | StatusTone;

export function LatestResults({ results, startedAt }: { results: ResultRow[]; startedAt: string }) {
  const { t } = useLanguage();
  const r = t.results;
  const [filter, setFilter] = useState<Filter>('all');
  const [browser, setBrowser] = useState('all');
  const browsers = useMemo(() => [...new Set(results.map((row) => row.browser))].sort(), [results]);
  const visible = results.filter((row) => (filter === 'all' || statusTone(row.status) === filter) && (browser === 'all' || row.browser === browser));
  return (
    <section className="card" aria-labelledby="results-title">
      <h2 id="results-title">{r.title(formatDate(startedAt, t.dateLocale))}</h2>
      <div className="filters">
        <label>{r.status}{' '}
          <select value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
            <option value="all">{r.all} ({results.length})</option>
            {(['good', 'detected', 'critical'] as const).map((tone) => (
              <option key={tone} value={tone}>{r.tone[tone]} ({results.filter((row) => statusTone(row.status) === tone).length})</option>
            ))}
          </select>
        </label>
        <label>{r.browser}{' '}
          <select value={browser} onChange={(e) => setBrowser(e.target.value)}>
            <option value="all">{r.all}</option>
            {browsers.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </label>
      </div>
      <ResultsTable rows={visible} />
    </section>
  );
}

function ResultsTable({ rows }: { rows: ResultRow[] }) {
  const { t } = useLanguage();
  const r = t.results;
  if (rows.length === 0) return <p className="empty">{r.empty}</p>;
  return (
    <div className="table-scroll">
      <table>
        <thead><tr><th>{r.status}</th><th>{r.test}</th><th>{r.browser}</th><th className="num">{r.duration}</th></tr></thead>
        <tbody>
          {rows.map((row) => {
            const tone = statusTone(row.status);
            return (
              <tr key={`${row.browser}-${row.name}`}>
                <td>
                  <span className={`status status--${tone}`} title={r.tone[tone]}>
                    <span aria-hidden="true">{ICON[tone]}</span> <span className="status__label">{r.tone[tone]}</span>
                  </span>
                </td>
                <td>{row.name}</td>
                <td><span className="chip">{row.browser}</span></td>
                <td className="num">{formatDuration(row.durationMs)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
