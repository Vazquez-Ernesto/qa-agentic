import type { DashboardData } from '../../src/reporting/dashboard-contract.ts';
import { useDashboardData } from './useDashboardData.ts';
import { useLanguage } from './i18n/LanguageContext.tsx';
import { Header } from './components/Header.tsx';
import { KpiTiles } from './components/KpiTiles.tsx';
import { RunTrend } from './components/RunTrend.tsx';
import { Verdicts } from './components/Verdicts.tsx';
import { Findings } from './components/Findings.tsx';
import { LatestResults } from './components/LatestResults.tsx';
import { formatDate } from './lib/format.ts';

export function App() {
  const state = useDashboardData();
  const { t } = useLanguage();
  return (
    <div className="page">
      <Header />
      <main>
        {state.kind === 'loading' && <p className="notice">{t.loading}</p>}
        {state.kind === 'error' && <LoadError message={state.message} />}
        {state.kind === 'ready' && <Dashboard data={state.data} />}
      </main>
      <footer className="footer">{t.footer}</footer>
    </div>
  );
}

function Dashboard({ data }: { data: DashboardData }) {
  const { t } = useLanguage();
  if (!data.latest) return <p className="notice">{t.noRuns}</p>;
  return (
    <>
      <p className="updated">{t.updated(formatDate(data.generatedAt, t.dateLocale))}</p>
      <KpiTiles data={data} />
      <RunTrend runs={data.runs} />
      <Verdicts verdicts={data.verdicts} analyzedRuns={data.analyzedRuns} />
      <Findings findings={data.latest.findings} />
      <LatestResults results={data.latest.results} startedAt={data.latest.startedAt} />
    </>
  );
}

function LoadError({ message }: { message: string }) {
  const { t } = useLanguage();
  return (
    <div className="notice notice--error" role="alert">
      <strong>{t.loadError}</strong> {message}
      <p>{t.loadErrorHint} <code>npm run dashboard:data</code>.</p>
    </div>
  );
}
