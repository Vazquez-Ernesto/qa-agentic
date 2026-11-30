import { test, expect } from '../fixtures.ts';

test.describe('Governance guard', () => {
  test('navigation to a blocked host is aborted and logged', async ({ page, evidence }) => {
    await expect(page.goto('https://www.utest.com/')).rejects.toThrow();
    expect(evidence.blockedNavigations).toHaveLength(1);
    expect(evidence.blockedNavigations[0]).toContain('utest.com');
  });

  test('navigation to a non-allowlisted host is aborted', async ({ page, evidence }) => {
    await expect(page.goto('https://example.com/')).rejects.toThrow();
    expect(evidence.blockedNavigations[0]).toContain('example.com');
  });
});
