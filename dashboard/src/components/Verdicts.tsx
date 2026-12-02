import type { VerdictRow } from '../../../src/reporting/dashboard-contract.ts';
import { CATEGORY_LABEL } from '../lib/format.ts';

export function Verdicts({ verdicts, analyzedRuns }: { verdicts: VerdictRow[]; analyzedRuns: number }) {
  return (
    <section className="card" aria-labelledby="verdicts-title">
      <h2 id="verdicts-title">BugAnalyzer verdicts</h2>
      <p className="card__intro">
        Deterministic rules over the last {analyzedRuns} runs. A single failure is never called a product defect.
      </p>
      {verdicts.length === 0 ? (
        <p className="empty">✓ Nothing needs attention: every test behaved consistently.</p>
      ) : (
        <ul className="verdicts">
          {verdicts.map((v) => <VerdictItem key={`${v.browser}-${v.name}`} verdict={v} />)}
        </ul>
      )}
    </section>
  );
}

function VerdictItem({ verdict }: { verdict: VerdictRow }) {
  return (
    <li className="verdict">
      <div className="verdict__head">
        <span className={`badge badge--${verdict.category}`}>{CATEGORY_LABEL[verdict.category]}</span>
        <span className="verdict__name">{verdict.name}</span>
        <span className="chip">{verdict.browser}</span>
      </div>
      <p>{verdict.reason} Failed in {verdict.failedRuns} of {verdict.observedRuns} runs.</p>
      {verdict.lastError && <pre className="error">{verdict.lastError}</pre>}
      <p className="next">Next action: {verdict.nextAction}</p>
    </li>
  );
}
