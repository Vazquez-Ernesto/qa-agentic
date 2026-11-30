import { describe, expect, it } from 'vitest';
import { formatBugReport, lintBugReport, lintErrorMessage, lintSteps, lintTitle, type BugReport } from '../../src/reporting/bug-report.ts';

const validReport: BugReport = {
  title: 'Windows 11 - Checkout - Item total ignores the second product',
  environment: 'Windows 11 - Firefox',
  preconditions: 'User is logged in',
  steps: ['Open https://www.saucedemo.com', 'Add two products to the cart', 'Click on "Checkout"'],
  expected: 'Item total equals the sum of both products.',
  actual: 'Item total only includes the first product.',
  frequency: 'Every time',
  evidence: ['screenshot-1.png'],
  reproducibility: '3/3',
};

const rules = (issues: { rule: string }[]) => issues.map((i) => i.rule);

describe('lintTitle', () => {
  it('accepts the "OS - Area - Description" format', () => {
    expect(lintTitle(validReport.title)).toEqual([]);
  });

  it('flags a missing segment, all caps and the browser name', () => {
    expect(rules(lintTitle('CHECKOUT BROKEN'))).toEqual(['title-format', 'no-all-caps']);
    expect(rules(lintTitle('Windows 11 - Cart - Firefox shows wrong total'))).toEqual(['no-browser-in-title']);
  });

  it('allows the browser name when the overview requires it', () => {
    expect(lintTitle('Windows 11 - Cart - Firefox shows wrong total', { allowBrowserInTitle: true })).toEqual([]);
  });
});

describe('lintSteps', () => {
  it('requires steps', () => {
    expect(rules(lintSteps([]))).toEqual(['steps-required']);
  });

  it('flags "Observe" as last step and URLs after step 1', () => {
    const steps = ['Open https://a.com', 'Go to https://a.com/cart', 'Observe the total'];
    expect(rules(lintSteps(steps))).toEqual(['url-only-first-step', 'no-observe-step']);
  });

  it('flags a first step that does not open the target and lowercase steps', () => {
    expect(rules(lintSteps(['click on cart']))).toEqual(['first-step-open', 'capitalize-steps']);
  });
});

describe('lintErrorMessage', () => {
  it.each(['None', 'N/A', '-', ' n/a '])('flags placeholder "%s"', (value) => {
    expect(rules(lintErrorMessage(value))).toEqual(['no-placeholder-error']);
  });

  it('accepts an empty or real error message', () => {
    expect(lintErrorMessage(undefined)).toEqual([]);
    expect(lintErrorMessage('500 Internal Server Error')).toEqual([]);
  });
});

describe('lintBugReport', () => {
  it('passes a well-formed report', () => {
    expect(lintBugReport(validReport)).toEqual([]);
  });

  it('never accepts a report without evidence', () => {
    expect(rules(lintBugReport({ ...validReport, evidence: [] }))).toContain('evidence-required');
  });
});

describe('formatBugReport', () => {
  it('numbers the steps and omits empty optional fields', () => {
    const text = formatBugReport(validReport);
    expect(text).toContain('1. Open https://www.saucedemo.com\n2. Add two products');
    expect(text).toContain('Precondition: User is logged in');
    expect(text).not.toContain('Error Message');
  });
});
