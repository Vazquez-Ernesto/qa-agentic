import type { FindingRow } from '../../../src/reporting/dashboard-contract.ts';

/** FunctionalValidator findings of the latest run (planted defects included): what the oracle expected vs saw. */
export function Findings({ findings }: { findings: FindingRow[] }) {
  if (findings.length === 0) return null;
  return (
    <section className="card" aria-labelledby="findings-title">
      <h2 id="findings-title">FunctionalValidator findings</h2>
      <p className="card__intro">Cross-view oracles of the latest run. Each one produced a screenshot and a bug-report draft for human review.</p>
      <div className="table-scroll">
        <table>
          <thead><tr><th>Check</th><th>What</th><th>Expected</th><th>Actual</th></tr></thead>
          <tbody>
            {findings.map((f, i) => (
              <tr key={`${f.checkId}-${i}`}><td><code>{f.checkId}</code></td><td>{f.description}</td><td>{f.expected}</td><td>{f.actual}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
