# AGENTS.md — Engineering rules for agentic-qa

These rules apply to every human and AI agent working in this repository.

## 1. Governance (non-negotiable)
1. **Authorized targets only.** Automation runs only against hosts listed in `config/targets.json` with `automationAllowed: true`. The global setup and the navigation guard enforce this; never weaken or bypass them.
2. **Crowdtesting platforms are out of bounds.** Never automate, scrape or let an LLM analyze uTest/Applause pages, test cycles, overviews or customer sites from those cycles. Their Terms of Use prohibit automated monitoring of the site, and their AI Guidelines prohibit analyzing customer-specific information with GenAI tools.
3. **No purchases, no payments.** Checkout flows stop before the final confirmation step, even on demo sites.
4. **No real personal data or credentials** in code, fixtures, prompts, logs or commits. Demo accounts must be the public ones published by the practice site.
5. **No fabricated results.** A defect is only reported with reproducible evidence (screenshot, log or trace) produced by an actual run.
6. **Humans approve.** Agents never accept agreements, invitations or terms, and never submit bug reports to any external system.
7. **Respect site terms.** No load tests, no CAPTCHA/MFA/auth bypass, sane parallelism.

## 2. Architecture
| Module | Path | Responsibility |
|---|---|---|
| Governance | `src/governance/` | Allowlist policy + navigation guard |
| Evidence | `src/evidence/` | Console/page-error capture, attachments |
| History | `src/history/` | SQLite traceability (runs, results) via `node:sqlite` |
| Reporting | `src/reporting/` | Bug report model, formatter and linter |
| Design (TestDesigner) | `src/design/` | Feature model → scenarios (positive/negative/BVA) → generated Playwright spec + coverage matrix |
| Validation (FunctionalValidator) | `src/validation/` | Cross-view consistency and sum oracles; failures → screenshot, SQLite finding and linted bug-report draft |
| Analysis (BugAnalyzer) | `src/analysis/` | Classifies failures from the run history: product-defect candidate, flaky, environment, planted defect lost, insufficient evidence |
| Dashboard | `dashboard/`, `src/reporting/dashboard-*.ts` | React + Vite app over a public JSON export of the history; published with the Allure report to GitHub Pages by CI |
| Models | `models/<target>/` | Feature models (JSON). The single source of truth for generated specs |
| CLI | `src/cli/` | `history`, `analyze`, `dashboard:data`, `lint:report`, `design` and `design:check` commands |
| E2E | `tests/e2e/` | Hand-written specs per target, page objects in `tests/pages/`, generated specs in `tests/e2e/generated/` |
| Unit | `tests/unit/` | Vitest tests of the framework itself |

Agents:
- **TestDesigner** (`.claude/agents/test-designer.md`): deterministic core in `src/design/`, orchestrated by Claude Code. The LLM decides *what* to model; the code decides *how* to generate.
- **FunctionalValidator** (`src/validation/`, `validator` fixture): verifies that the same value is identical in every view (reference = majority, so the outlier is blamed) and that totals add up. Uses soft assertions so every check runs. Failures produce evidence, a finding in SQLite and a bug-report **draft** that a human must reproduce and review — drafts are never submitted.
- **BugAnalyzer** (`src/analysis/`, `npm run analyze`): deterministic rules over the SQLite history. A product-defect candidate needs ≥ 2 consecutive failing runs with the same error signature; a single failure is never a defect. It classifies, it does not report: a human reproduces every candidate.
- **Dashboard** (`dashboard/`): published publicly. The export must never contain local paths, evidence files, credentials or data from non-authorized targets; `tests/unit/reporting/dashboard-data.test.ts` guards the paths. The browser code imports only type files (`dashboard-contract.ts`, `analysis/category.ts`, `history/summary.ts`), never Node modules.

Oracles never pass on empty input: consistency needs ≥ 2 observations, sums need ≥ 1 part, list oracles wait for items.

Generated specs (`tests/e2e/generated/**`) are never edited by hand: change the model and run `npm run design`.

## 3. Code rules
- TypeScript strict, executed natively by Node 24 (erasable syntax only: no `enum`, no parameter properties, no `namespace`).
- Relative imports use the `.ts` extension. Type-only imports use `import type`.
- Functions ≤ 20 lines. Reuse before adding: check existing modules first.
- Page objects use `data-test` locators (`getByTestId`). No CSS/XPath unless no test id exists.
- Small, reviewable changes: one cause, one fix. Do not touch unrelated files.

## 4. Verification (before declaring anything done)
```bash
npm run typecheck
npm run test:unit
npm run design:check
npm run test:e2e
```
CI (`.github/workflows/ci.yml`) runs the same steps on every push to `main` and every pull request.
If a test fails, show the output. Never skip or disable a test to make a run green. Known planted defects use `test.fail()` with a description.

## 5. Git
- Conventional commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`).
- No AI attribution or `Co-Authored-By` lines.
- Never push without explicit approval.
