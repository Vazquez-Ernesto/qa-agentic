import type { DashboardData } from '../../src/reporting/dashboard-contract.ts';
import { useDashboardData } from './useDashboardData.ts';
import { Header } from './components/Header.tsx';
import { KpiTiles } from './components/KpiTiles.tsx';
import { RunTrend } from './components/RunTrend.tsx';
import { Verdicts } from './components/Verdicts.tsx';
import { Findings } from './components/Findings.tsx';
import { LatestResults } from './components/LatestResults.tsx';
import { formatDate } from './lib/format.ts';

export function App() {
  const state = useDashboardData();
  return (
    <div className="page">
      <Header />
      <main>
        {state.kind === 'loading' && <p className="notice">Loading run history…</p>}
        {state.kind === 'error' && <LoadError message={state.message} />}
        {state.kind === 'ready' && <Dashboard data={state.data} />}
      </main>
      <Footer />
    </div>
  );
}

function Dashboard({ data }: { data: DashboardData }) {
  if (!data.latest) return <p className="notice">No runs recorded yet. Run <code>npm run test:e2e</code> first.</p>;
  return (
    <>
      <p className="updated">Data generated {formatDate(data.generatedAt)}</p>
      <KpiTiles data={data} />
      <RunTrend runs={data.runs} />
      <Verdicts verdicts={data.verdicts} analyzedRuns={data.analyzedRuns} />
      <Findings findings={data.latest.findings} />
      <LatestResults results={data.latest.results} startedAt={data.latest.startedAt} />
    </>
  );
}

function LoadError({ message }: { message: string }) {
  return (
    <div className="notice notice--error" role="alert">
      <strong>Could not load the run history.</strong> {message}
      <p>Locally, generate it with <code>npm run dashboard:data</code>.</p>
    </div>
  );
}

function Footer() {
  return (
    <footer className="footer">
      Governed automation: runs only against authorized practice targets (SauceDemo). No customer sites, no real
      personal data, no purchases. Every candidate defect is reproduced by a human before it is reported.
    </footer>
  );
}
