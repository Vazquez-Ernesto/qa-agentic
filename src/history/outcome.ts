/**
 * Maps Playwright's raw status to a traceable outcome.
 * A planted defect that fails as declared with test.fail() is a detection, not a regression.
 */
export function outcomeOf(status: string | undefined, expectedStatus: string): string {
  if (!status) return 'unknown';
  if (status === 'failed' && expectedStatus === 'failed') return 'expected-failure';
  if (status === 'passed' && expectedStatus === 'failed') return 'unexpected-pass';
  return status;
}
