import { readFileSync } from 'node:fs';

export interface AuthorizedTarget {
  name: string;
  baseUrl: string;
  purpose: string;
  automationAllowed: boolean;
}

export interface TargetsConfig {
  authorizedTargets: AuthorizedTarget[];
  blockedHosts: string[];
}

export class PolicyViolationError extends Error {
  override name = 'PolicyViolationError';
}

export const DEFAULT_TARGETS_PATH = 'config/targets.json';

export function loadTargets(path: string = DEFAULT_TARGETS_PATH): TargetsConfig {
  return JSON.parse(readFileSync(path, 'utf-8')) as TargetsConfig;
}

function hostMatches(host: string, pattern: string): boolean {
  return host === pattern || host.endsWith(`.${pattern}`);
}

function hostOf(url: string): string {
  return new URL(url).hostname.toLowerCase();
}

export function assertAuthorized(url: string, config: TargetsConfig): AuthorizedTarget {
  const host = hostOf(url);
  const blocked = config.blockedHosts.find((pattern) => hostMatches(host, pattern));
  if (blocked) {
    throw new PolicyViolationError(`Blocked host "${host}" (rule: ${blocked}). Automation is not authorized.`);
  }
  const target = config.authorizedTargets.find((t) => hostOf(t.baseUrl) === host);
  if (!target) {
    throw new PolicyViolationError(`Host "${host}" is not in the authorized targets allowlist.`);
  }
  if (!target.automationAllowed) {
    throw new PolicyViolationError(`Automation is disabled for target "${target.name}".`);
  }
  return target;
}

export function isAuthorized(url: string, config: TargetsConfig): boolean {
  try {
    assertAuthorized(url, config);
    return true;
  } catch {
    return false;
  }
}
