---
name: qa-test-design
description: Design test scenarios (positive, negative, boundary, consistency, exploratory) for an authorized target and turn them into Playwright specs with page objects. Use when asked to design tests, add coverage, or create a spec for a feature of an allowlisted target.
---

# QA test design

## Preconditions
1. Confirm the target host is in `config/targets.json` with `automationAllowed: true`. If not, stop and say why.
2. Never design or run tests for uTest/Applause cycles or their customer sites.

## Steps
1. List the feature's user flows in one sentence each.
2. For each flow, write scenarios in a table: `ID | Scenario | Type (positive/negative/boundary/consistency) | Oracle`.
   - Oracle = how the expected result is decided (rule, sum, sort order, message text).
3. Add boundary values for every numeric or length input (min-1, min, max, max+1).
4. Add at least one consistency check across views (e.g. price in list = price in cart = price in summary).
5. Implement:
   - **Forms with field rules** (required, max length): describe them in `models/<target>/<feature>.json` and run `npm run design -- <model>`. The TestDesigner generates positive, required-negative and BVA scenarios, the spec in `tests/e2e/generated/<target>/` and the coverage matrix in `design/coverage/`. Never edit generated specs by hand.
   - **Flows with custom oracles** (sums, sorting, cross-view consistency): page object in `tests/pages/` using `getByTestId` (data-test) and a hand-written spec in `tests/e2e/<target>/` importing `test, expect` from `tests/fixtures.ts` (it installs the guard and evidence).
   - Functions ≤ 20 lines; reuse existing page objects.
6. Stop checkout flows before the final confirmation step.
7. Run `npm run typecheck` and the new spec. Show real output; never claim a pass you did not see.

## Output
The scenario table + the files created + the test run output.
