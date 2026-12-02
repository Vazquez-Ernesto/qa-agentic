import type { VerdictRow } from '../../../src/reporting/dashboard-contract.ts';
import { useLanguage } from '../i18n/LanguageContext.tsx';

export function Verdicts({ verdicts, analyzedRuns }: { verdicts: VerdictRow[]; analyzedRuns: number }) {
  const { t } = useLanguage();
  return (
    <section className="card" aria-labelledby="verdicts-title">
      <h2 id="verdicts-title">{t.verdicts.title}</h2>
      <p className="card__intro">{t.verdicts.intro(analyzedRuns)}</p>
      {verdicts.length === 0 ? (
        <p className="empty">✓ {t.verdicts.none}</p>
      ) : (
        <ul className="verdicts">
          {verdicts.map((v) => <VerdictItem key={`${v.browser}-${v.name}`} verdict={v} />)}
        </ul>
      )}
    </section>
  );
}

function VerdictItem({ verdict }: { verdict: VerdictRow }) {
  const { t } = useLanguage();
  const reason = t.verdicts.reason?.[verdict.category] ?? verdict.reason;
  const action = t.verdicts.action?.[verdict.category] ?? verdict.nextAction;
  return (
    <li className="verdict">
      <div className="verdict__head">
        <span className={`badge badge--${verdict.category}`}>{t.verdicts.category[verdict.category]}</span>
        <span className="verdict__name">{verdict.name}</span>
        <span className="chip">{verdict.browser}</span>
      </div>
      <p>{reason} {t.verdicts.failedIn(verdict.failedRuns, verdict.observedRuns)}</p>
      {verdict.lastError && <pre className="error">{verdict.lastError}</pre>}
      <p className="next">{t.verdicts.next}: {action}</p>
    </li>
  );
}
