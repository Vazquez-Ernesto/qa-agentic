---
name: qa-evidence-review
description: Review the evidence of a test run (Allure results, screenshots, console logs, traces, SQLite history) to separate real defects from flaky tests and environment noise. Use after a run when asked what failed, why, or whether a failure is a real bug.
---

# QA evidence review

## Steps
1. List the run: `npm run history -- 1`. It also prints FunctionalValidator **findings** with their screenshot and `bug-draft-*.json`; lint each draft with `npm run lint:report -- <draft>` and reproduce it 3 times before it becomes a real report.
2. Run `npm run analyze -- 10` for a first classification from the history (defect candidate, flaky, environment, planted lost, insufficient evidence). Treat it as a starting point backed by rules, then confirm it with the evidence below.
3. For each failed test, open its evidence in `test-results/<test>/` (screenshot, `trace.zip`, logs) or in the Allure report.
4. Classify the failure:
   - **Product defect**: reproducible, contradicts a clear oracle (rule, total, message).
   - **Test defect**: wrong locator/oracle or timing; fix the test, not the product claim.
   - **Environment**: network, site downtime, blocked navigation (`blocked-navigations.log`).
   - **Planted defect**: expected failures marked with `test.fail()`; confirm they still fail.
5. Re-run the failing spec in isolation up to 3 times before calling it a product defect.
6. Never edit evidence and never mark a test as passed without a real green run.

## Output
A table: `Test | Classification | Evidence | Next action`.
