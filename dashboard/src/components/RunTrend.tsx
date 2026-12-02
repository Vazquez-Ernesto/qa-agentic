import { useState } from 'react';
import type { RunSummary } from '../../../src/reporting/dashboard-contract.ts';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { formatDate, niceMax } from '../lib/format.ts';

// Stack order, bottom to top. Colours come from CSS tokens validated for both themes.
const SEGMENTS = [
  { key: 'passed', icon: '✓', className: 'seg--good' },
  { key: 'plantedDetected', icon: '◆', className: 'seg--detected' },
  { key: 'problems', icon: '✕', className: 'seg--critical' },
] as const;

const WIDTH = 720;
const HEIGHT = 240;
const PAD = { top: 12, right: 8, bottom: 28, left: 32 };
const GAP = 2;

export function RunTrend({ runs }: { runs: RunSummary[] }) {
  const { t } = useLanguage();
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(...runs.map((r) => r.total)));
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const slot = (WIDTH - PAD.left - PAD.right) / runs.length;
  const barW = Math.min(36, slot * 0.6);
  const y = (value: number) => PAD.top + plotH - (value / max) * plotH;
  return (
    <section className="card" aria-labelledby="trend-title">
      <h2 id="trend-title">{t.trend.title}</h2>
      <Legend />
      <div className="chart">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={t.trend.aria(runs.length)}>
          <Grid max={max} y={y} />
          {runs.map((run, i) => (
            <Bar key={run.id} run={run} x={PAD.left + slot * i + (slot - barW) / 2} width={barW} y={y}
              slotX={PAD.left + slot * i} slotW={slot} index={i} onHover={setActive} />
          ))}
        </svg>
        {active !== null && <Tooltip run={runs[active]} index={active} left={((PAD.left + slot * (active + 0.5)) / WIDTH) * 100} />}
      </div>
      <TrendTable runs={runs} />
    </section>
  );
}

function Legend() {
  const { t } = useLanguage();
  return (
    <ul className="legend">
      {SEGMENTS.map((s) => (
        <li key={s.key}><span className={`swatch ${s.className}`} aria-hidden="true" /> {s.icon} {t.trend.segments[s.key]}</li>
      ))}
    </ul>
  );
}

function Grid({ max, y }: { max: number; y: (v: number) => number }) {
  const ticks = [0, max / 2, max];
  return (
    <g className="grid">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(t)} y2={y(t)} />
          <text x={PAD.left - 6} y={y(t)} dy="0.32em" textAnchor="end">{t}</text>
        </g>
      ))}
    </g>
  );
}

interface BarProps {
  run: RunSummary; x: number; width: number; y: (v: number) => number;
  slotX: number; slotW: number; index: number; onHover: (i: number | null) => void;
}

function Bar({ run, x, width, y, slotX, slotW, index, onHover }: BarProps) {
  const { t } = useLanguage();
  const seg = t.trend.segments;
  let base = 0;
  const visible = SEGMENTS.filter((s) => run[s.key] > 0);
  return (
    <g>
      {visible.map((s, i) => {
        const top = base + run[s.key];
        const isTop = i === visible.length - 1;
        const rect = { x, y: y(top), w: width, h: Math.max(0, y(base) - y(top) - (base > 0 ? GAP : 0)) };
        base = top;
        return <path key={s.key} className={s.className} d={barPath(rect, isTop ? 4 : 0)} />;
      })}
      <text className="axis-label" x={slotX + slotW / 2} y={HEIGHT - 8} textAnchor="middle">#{index + 1}</text>
      <rect className="hit" x={slotX} y={0} width={slotW} height={HEIGHT} tabIndex={0}
        aria-label={`${t.trend.run} ${index + 1}: ${seg.passed} ${run.passed}, ${seg.plantedDetected} ${run.plantedDetected}, ${seg.problems} ${run.problems}`}
        onMouseEnter={() => onHover(index)} onMouseLeave={() => onHover(null)}
        onFocus={() => onHover(index)} onBlur={() => onHover(null)} />
    </g>
  );
}

/** Rectangle with rounded top corners only: the data end, anchored to the baseline. */
function barPath({ x, y, w, h }: { x: number; y: number; w: number; h: number }, r: number): string {
  const radius = Math.min(r, w / 2, h);
  return `M${x},${y + h} V${y + radius} Q${x},${y} ${x + radius},${y} H${x + w - radius} Q${x + w},${y} ${x + w},${y + radius} V${y + h} Z`;
}

function Tooltip({ run, index, left }: { run: RunSummary; index: number; left: number }) {
  const { t } = useLanguage();
  return (
    <div className="tooltip" style={{ left: `${left}%` }} role="status">
      <strong>{t.trend.run} #{index + 1}</strong>
      <span className="tooltip__muted">{formatDate(run.startedAt, t.dateLocale)}</span>
      {SEGMENTS.map((s) => (
        <span key={s.key}><span className={`swatch ${s.className}`} aria-hidden="true" /> {t.trend.segments[s.key]}: <b>{run[s.key]}</b></span>
      ))}
    </div>
  );
}

function TrendTable({ runs }: { runs: RunSummary[] }) {
  const { t } = useLanguage();
  const seg = t.trend.segments;
  return (
    <details className="table-view">
      <summary>{t.trend.showTable}</summary>
      <table>
        <thead><tr><th>{t.trend.run}</th><th>{t.trend.started}</th><th>{seg.passed}</th><th>{seg.plantedDetected}</th><th>{seg.problems}</th><th>{t.trend.total}</th></tr></thead>
        <tbody>
          {runs.map((r, i) => (
            <tr key={r.id}><td>#{i + 1}</td><td>{formatDate(r.startedAt, t.dateLocale)}</td><td>{r.passed}</td><td>{r.plantedDetected}</td><td>{r.problems}</td><td>{r.total}</td></tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
