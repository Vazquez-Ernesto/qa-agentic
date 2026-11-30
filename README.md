# agentic-qa

Governed QA automation framework: Playwright + TypeScript, evidence collection, SQLite traceability, Allure reporting and a bug-report linter. Built to grow into a multi-agent QA system that **only operates on authorized targets**.

> First target: [SauceDemo](https://www.saucedemo.com), a public site built for automation practice, including planted defects used as ground truth.

## Requirements
- Node.js **24+** (uses native TypeScript execution and `node:sqlite`)
- Java 8+ (only for the Allure CLI)
- Git

## Installation
```bash
npm install
npx playwright install firefox chromium
```

## Usage
```bash
npm run typecheck        # TypeScript strict
npm run test:unit        # framework tests (Vitest)
npm run test:e2e         # Playwright e2e on SauceDemo (Firefox + Chromium)
npm test                 # all of the above
npm run report:generate  # build Allure report from allure-results/
npm run report:open      # open it
npm run history          # last runs from SQLite (.qa-history/history.db)
npm run lint:report -- examples/bug-report.example.json
npm run design -- models/saucedemo/login.json models/saucedemo/checkout-information.json
```

## TestDesigner (Phase 2)
Describe a form in a **feature model** (`models/<target>/<feature>.json`): fields, `data-test` ids, valid samples and the **observed** error messages (oracles). Then:

```bash
npm run design -- models/saucedemo/checkout-information.json
```

It generates, deterministically:
- Scenarios: happy path, one negative per required field, BVA (max / max+1) per length rule — each varying exactly one field.
- `tests/e2e/generated/<target>/<feature>.spec.ts`: a Playwright spec that uses the governed fixtures (guard + evidence + history).
- `design/coverage/<target>-<feature>.md`: scenario and field coverage matrix.

`npm run design:check` regenerates every model in memory and fails if a committed spec or coverage file is out of sync (edited by hand or not regenerated). CI runs it on every push.

Governance applies before generation: models whose `baseUrl` is not an authorized target are rejected. Models without oracles are rejected too: no oracle, no assertion.

## FunctionalValidator (Phase 3)
Cross-view oracles: the same product price must be identical in the list, detail, cart and overview, and totals must add up (item total = Σ line items, total = item total + tax).

```ts
test('price and totals are consistent', async ({ page, validator }) => {
  const flow = await observePurchaseFlow(page, USERS.standard);
  await validator.verify(checkConsistency('PRICE-CONSISTENCY', 'backpack price across views', flow.price), ctx);
  await validator.verify(checkSum('GRAND-TOTAL', 'total vs item total plus tax', [flow.subtotal, flow.tax], flow.total), ctx);
});
```

On failure the validator takes its own screenshot, stores a **finding** in SQLite (`npm run history`) and writes `bug-draft-<check>.json`, which passes `npm run lint:report`. Ground truth: `visual_user` shows a random list price (observed 10/10 runs) and is detected on both browsers.

## CI
GitHub Actions (`.github/workflows/ci.yml`): typecheck + unit tests, then `design:check` and e2e on Firefox and Chromium. The Allure report is uploaded as an artifact on every run, and Playwright evidence (screenshots, videos, traces) on failure.

## Governance
See [AGENTS.md](AGENTS.md). In short:
- Allowlist in `config/targets.json`; the run aborts before opening a browser if `baseURL` is not authorized.
- A navigation guard aborts any page navigation to non-authorized hosts and logs it as evidence.
- uTest/Applause are explicitly blocked: their Terms of Use and AI Guidelines prohibit automation and GenAI analysis of their cycles.
- No purchases (checkout stops before "Finish"), no real personal data, no auto-submitted reports.

## Evidence per test
- Screenshot (always), video and trace (on failure)
- `browser-console.log`, `page-errors.log`, `blocked-navigations.log`
- Result row in SQLite with status, duration, error and attachment paths

## Roadmap
| Phase | Scope | Status |
|---|---|---|
| 1 | Repo, governance, Playwright, evidence, Allure, SQLite, linter, framework tests | ✅ |
| 2 | TestDesigner agent: feature models → scenarios → generated specs + coverage | ✅ |
| 3 | FunctionalValidator: cross-view consistency and sum oracles, findings and bug-report drafts | ✅ |
| 4 | BugAnalyzer: classification, reproducibility (auto re-run), duplicate detection over findings | ⏳ |
| 5 | ReportGenerator + dashboards; second practice target with precision/recall vs planted bugs | ⏳ |
| 6 | Java adapter for existing Selenium/Cucumber suites | ⏳ |
