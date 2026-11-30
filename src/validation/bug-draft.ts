import type { BugReport } from '../reporting/bug-report.ts';
import type { CheckResult } from './consistency.ts';

export interface DraftContext {
  os: string;
  environment: string;
  area: string;
  steps: string[];
  evidence: string[];
  preconditions?: string;
}

const OS_NAMES: Record<string, string> = { win32: 'Windows', darwin: 'macOS', linux: 'Linux' };

export function osName(platform: string = process.platform): string {
  return OS_NAMES[platform] ?? platform;
}

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * A DRAFT for human review: frequency is "Once" and reproducibility is pending
 * because the agent observed it a single time. A human reproduces before submitting.
 */
export function draftFromCheck(result: CheckResult, ctx: DraftContext): BugReport {
  return {
    title: `${ctx.os} - ${ctx.area} - ${capitalize(result.description)} is inconsistent`,
    environment: ctx.environment,
    preconditions: ctx.preconditions,
    steps: ctx.steps,
    expected: `${capitalize(result.description)}: ${result.expected}.`,
    actual: `Observed: ${result.actual}.`,
    frequency: 'Once',
    evidence: ctx.evidence,
    reproducibility: 'Pending human reproduction (observed once by the FunctionalValidator)',
  };
}
