import type { DashboardData, RunSummary } from '../../../src/reporting/dashboard-contract.ts';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import type { Messages } from '../i18n/messages.ts';
import { healthPercent } from '../lib/format.ts';

interface Tile {
  label: string;
  value: string;
  detail: string;
}

function tilesFor(latest: RunSummary, data: DashboardData, t: Messages['tiles']): Tile[] {
  return [
    { label: t.expected, value: `${healthPercent(latest)}%`, detail: t.expectedDetail(latest.passed + latest.plantedDetected, latest.total) },
    { label: t.planted, value: String(latest.plantedDetected), detail: t.plantedDetail },
    { label: t.problems, value: String(latest.problems), detail: t.problemsDetail },
    { label: t.attention, value: String(data.verdicts.length), detail: t.attentionDetail(data.analyzedRuns) },
  ];
}

export function KpiTiles({ data }: { data: DashboardData }) {
  const { t } = useLanguage();
  const latest = data.runs.at(-1);
  if (!latest) return null;
  return (
    <section className="tiles" aria-label={t.tiles.expected}>
      {tilesFor(latest, data, t.tiles).map((tile) => (
        <article className="tile" key={tile.label}>
          <h2 className="tile__label">{tile.label}</h2>
          <p className="tile__value">{tile.value}</p>
          <p className="tile__detail">{tile.detail}</p>
        </article>
      ))}
    </section>
  );
}
