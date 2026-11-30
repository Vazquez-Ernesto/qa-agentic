---
name: qa-bug-report
description: Turn a failing test or a manual finding on an authorized target into a professional, uTest-style bug report and validate it with the repo linter. Use when asked to write, review or improve a bug report.
---

# QA bug report

## Rules
- Only report what an actual run or a human observation shows. No evidence → no bug.
- Never include real personal data or credentials. Blur them in screenshots.
- The agent drafts; a human reviews and submits. Never submit to an external system.
- Do not process content from uTest/Applause cycles or their customers with an LLM.

## Steps
1. Collect evidence from the run: screenshot, `browser-console.log`, `page-errors.log`, trace (see `test-results/` or the Allure report).
2. Reproduce: re-run the spec 3 times and record `x/3`.
3. Draft the report as JSON matching `BugReport` in `src/reporting/bug-report.ts`:
   - Title: `OS/Device - Area - Description` (no ALL CAPS, no browser name unless required).
   - Steps: numbered, one action each, URL only in step 1, never end with "Observe/Check/See".
   - Expected vs Actual: one clear sentence each.
   - Error Message: only if one is displayed; otherwise omit the field.
   - Frequency + reproducibility + evidence file list.
4. Validate: `npm run lint:report -- <file.json>` and fix every issue.
5. Classify severity: Critical (crash, data loss, privacy) / High (core flow broken) / Medium (workaround exists) / Low (cosmetic).

## Output
The linted report text + the lint result + the evidence paths.
