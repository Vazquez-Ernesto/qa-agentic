// Playwright error messages carry terminal colour codes; they must not make two equal failures look different.
const ANSI = /\u001b\[[0-9;]*m/g;

// Failures caused by the machine, the network or the browser, not by the product under test.
const ENVIRONMENT_PATTERNS: readonly RegExp[] = [
  /Test timeout of \d+ms exceeded/,
  /Navigation timeout of \d+ms exceeded/,
  /net::ERR_/,
  /NS_ERROR_/,
  /\b(ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN)\b/,
  /Target page, context or browser has been closed/,
  /browserType\.launch/,
];

const FAILING_STATUSES = new Set(['failed', 'timedOut', 'interrupted']);

export function stripAnsi(text: string): string {
  return text.replace(ANSI, '');
}

/** Stable identity of a failure: first lines of the message, without colours or durations. */
export function failureSignature(error: string | undefined): string {
  if (!error) return 'no error message';
  const lines = stripAnsi(error).split('\n').map((line) => line.trim()).filter(Boolean);
  return lines.slice(0, 3).join(' | ').replace(/\d+ms/g, 'Nms');
}

export function isEnvironmentFailure(error: string | undefined): boolean {
  if (!error) return false;
  const clean = stripAnsi(error);
  return ENVIRONMENT_PATTERNS.some((pattern) => pattern.test(clean));
}

export function isFailing(status: string): boolean {
  return FAILING_STATUSES.has(status);
}
