export type Frequency = 'Every time' | 'Occasionally' | 'Hardly ever' | 'Once';

export interface BugReport {
  title: string;
  environment: string;
  preconditions?: string;
  steps: string[];
  expected: string;
  actual: string;
  errorMessage?: string;
  frequency: Frequency;
  evidence: string[];
  reproducibility: string;
}

export interface LintIssue {
  field: keyof BugReport;
  rule: string;
  message: string;
}

export interface LintOptions {
  allowBrowserInTitle?: boolean;
}

const FORBIDDEN_LAST_STEP = /^(observe|check|see|view results?|find|pay attention)\b/i;
const URL_PATTERN = /https?:\/\/\S+/i;
const PLACEHOLDER_ERROR = /^(none|n\/a|-)$/i;
const BROWSER_NAMES = /\b(chrome|firefox|safari|edge|opera)\b/i;

function issue(field: keyof BugReport, rule: string, message: string): LintIssue {
  return { field, rule, message };
}

function isAllCaps(text: string): boolean {
  const letters = text.replace(/[^a-zA-Z]/g, '');
  return letters.length > 3 && letters === letters.toUpperCase();
}

export function lintTitle(title: string, options: LintOptions = {}): LintIssue[] {
  const issues: LintIssue[] = [];
  if (title.split(' - ').length < 3) {
    issues.push(issue('title', 'title-format', 'Title must follow "OS/Device - Area - Description".'));
  }
  if (isAllCaps(title)) issues.push(issue('title', 'no-all-caps', 'Title must not be written in ALL CAPS.'));
  if (!options.allowBrowserInTitle && BROWSER_NAMES.test(title)) {
    issues.push(issue('title', 'no-browser-in-title', 'Do not include the browser name unless the overview asks for it.'));
  }
  return issues;
}

export function lintSteps(steps: string[]): LintIssue[] {
  if (steps.length === 0) return [issue('steps', 'steps-required', 'At least one step is required.')];
  const issues: LintIssue[] = [];
  if (!URL_PATTERN.test(steps[0]) && !/^open\b/i.test(steps[0])) {
    issues.push(issue('steps', 'first-step-open', 'Step 1 must open the URL or app under test.'));
  }
  if (steps.slice(1).some((s) => URL_PATTERN.test(s))) {
    issues.push(issue('steps', 'url-only-first-step', 'Write the URL only in step 1.'));
  }
  if (FORBIDDEN_LAST_STEP.test(steps[steps.length - 1])) {
    issues.push(issue('steps', 'no-observe-step', 'The last step must be an action, not "Observe/Check/See".'));
  }
  if (steps.some((s) => s.length > 0 && s[0] !== s[0].toUpperCase())) {
    issues.push(issue('steps', 'capitalize-steps', 'Every step must start with a capital letter.'));
  }
  return issues;
}

export function lintErrorMessage(errorMessage?: string): LintIssue[] {
  if (errorMessage === undefined || !PLACEHOLDER_ERROR.test(errorMessage.trim())) return [];
  return [issue('errorMessage', 'no-placeholder-error', 'Leave Error Message empty when there is no error.')];
}

export function lintEvidence(evidence: string[]): LintIssue[] {
  if (evidence.length > 0) return [];
  return [issue('evidence', 'evidence-required', 'Never report a bug without evidence.')];
}

export function lintBugReport(report: BugReport, options: LintOptions = {}): LintIssue[] {
  return [
    ...lintTitle(report.title, options),
    ...lintSteps(report.steps),
    ...lintErrorMessage(report.errorMessage),
    ...lintEvidence(report.evidence),
  ];
}

export function formatBugReport(report: BugReport): string {
  const steps = report.steps.map((step, i) => `${i + 1}. ${step}`).join('\n');
  const lines = [
    `Title: ${report.title}`,
    `Environment: ${report.environment}`,
    report.preconditions ? `Precondition: ${report.preconditions}` : '',
    `Actions Performed:\n${steps}`,
    `Expected Result: ${report.expected}`,
    `Actual Result: ${report.actual}`,
    report.errorMessage ? `Error Message: ${report.errorMessage}` : '',
    `Frequency: ${report.frequency}`,
    `Reproducibility: ${report.reproducibility}`,
    `Evidence:\n${report.evidence.map((e) => `- ${e}`).join('\n')}`,
  ];
  return lines.filter((line) => line !== '').join('\n');
}
