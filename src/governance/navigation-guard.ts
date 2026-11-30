import type { Page } from '@playwright/test';
import { isAuthorized, type TargetsConfig } from './policy.ts';
import type { EvidenceLog } from '../evidence/evidence-collector.ts';

/**
 * Aborts any top-level document navigation to a host that is not authorized.
 * Sub-resources (scripts, images, fonts) are not touched: the guard protects
 * against the agent *driving* a non-authorized site, not against third-party assets.
 * Only non-authorized URLs are intercepted, so traffic to the target pays no routing cost.
 */
export async function installNavigationGuard(
  page: Page,
  config: TargetsConfig,
  log: EvidenceLog,
): Promise<void> {
  const unauthorized = (url: URL) => !isAuthorized(url.href, config);
  await page.route(unauthorized, async (route) => {
    const request = route.request();
    const isDocument = request.resourceType() === 'document' && request.frame() === page.mainFrame();
    if (isDocument && !isAuthorized(request.url(), config)) {
      log.blockedNavigations.push(`[${new Date().toISOString()}] ${request.url()}`);
      await route.abort('blockedbyclient');
      return;
    }
    await route.fallback();
  });
}
