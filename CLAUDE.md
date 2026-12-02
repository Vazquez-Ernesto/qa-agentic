# CLAUDE.md

Read and follow `AGENTS.md` before any change. It contains the governance rules, architecture and verification steps.

## Commands
- `npm run typecheck` — TypeScript strict check
- `npm run test:unit` — framework tests (Vitest)
- `npm run test:e2e` — Playwright against authorized targets (SauceDemo)
- `npm run report:generate && npm run report:open` — Allure report
- `npm run history` — last runs stored in SQLite
- `npm run analyze -- [runs]` — BugAnalyzer: classify failures (defect candidate, flaky, environment...)
- `npm run dashboard:data && npm run dashboard:build` — export the history and build the React dashboard (`dashboard:dev` for hot reload)
- `npm run lint:report -- <report.json>` — validate a bug report draft
- `npm run design -- models/<target>/<feature>.json` — TestDesigner: generate scenarios, spec and coverage
- `npm run design:check` — fail if generated specs are out of sync with their models

## Agents
- `test-designer` (`.claude/agents/test-designer.md`)

## Skills
Project skills live in `.claude/skills/`: `qa-test-design`, `qa-bug-report`, `qa-evidence-review`.
