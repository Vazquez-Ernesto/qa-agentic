import type { DashboardData, RunSummary } from '../../../src/reporting/dashboard-contract.ts';
import { healthPercent } from '../lib/format.ts';

interface Tile {
  label: string;
  value: string;
  detail: string;
}

function tilesFor(latest: RunSummary, data: DashboardData): Tile[] {
  return [
    { label: 'Behaved as expected', value: `${healthPercent(latest)}%`, detail: `${latest.passed + latest.plantedDetected} of ${latest.total} tests in the latest run` },
    { label: 'Planted defects detected', value: String(latest.plantedDetected), detail: 'Known bugs the suite must keep catching' },
    { label: 'Problems', value: String(latest.problems), detail: 'Unexpected failures in the latest run' },
    { label: 'Need attention', value: String(data.verdicts.length), detail: `BugAnalyzer verdicts over ${data.analyzedRuns} runs` },
  ];
}

export function KpiTiles({ data }: { data: DashboardData }) {
  const latest = data.runs.at(-1);
  if (!latest) return null;
  return (
    <section className="tiles" aria-label="Latest run summary">
      {tilesFor(latest, data).map((tile) => (
        <article className="tile" key={tile.label}>
          <h2 className="tile__label">{tile.label}</h2>
          <p className="tile__value">{tile.value}</p>
          <p className="tile__detail">{tile.detail}</p>
        </article>
      ))}
    </section>
  );
}
