import type { FindingRow } from '../../../src/reporting/dashboard-contract.ts';
import { useLanguage } from '../i18n/LanguageContext.tsx';

/** FunctionalValidator findings of the latest run (planted defects included): what the oracle expected vs saw. */
export function Findings({ findings }: { findings: FindingRow[] }) {
  const { t } = useLanguage();
  if (findings.length === 0) return null;
  const f = t.findings;
  return (
    <section className="card" aria-labelledby="findings-title">
      <h2 id="findings-title">{f.title}</h2>
      <p className="card__intro">{f.intro}</p>
      <div className="table-scroll">
        <table>
          <thead><tr><th>{f.check}</th><th>{f.what}</th><th>{f.expected}</th><th>{f.actual}</th></tr></thead>
          <tbody>
            {findings.map((row, i) => (
              <tr key={`${row.checkId}-${i}`}><td><code>{row.checkId}</code></td><td>{row.description}</td><td>{row.expected}</td><td>{row.actual}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
