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
| CLI | `src/cli/` | `history` and `lint:report` commands |
| E2E | `tests/e2e/` | Playwright specs per target + page objects in `tests/pages/` |
| Unit | `tests/unit/` | Vitest tests of the framework itself |

Planned agents (next phases): RequirementAnalyzer, TestDesigner, FunctionalValidator, BugAnalyzer, ReportGenerator — always operating on authorized targets only.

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
npm run test:e2e
```
If a test fails, show the output. Never skip or disable a test to make a run green. Known planted defects use `test.fail()` with a description.

## 5. Git
- Conventional commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`).
- No AI attribution or `Co-Authored-By` lines.
- Never push without explicit approval.
