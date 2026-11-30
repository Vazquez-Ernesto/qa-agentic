import { test, expect } from '../../fixtures.ts';
import { LoginPage } from '../../pages/login-page.ts';
import { InventoryPage } from '../../pages/inventory-page.ts';
import { PASSWORD, USERS } from '../../data/saucedemo-users.ts';

/**
 * SauceDemo plants defects on purpose for "problem_user".
 * These checks are the ground truth to measure whether the validator detects real bugs:
 * they are expected to FAIL (test.fail) and keep full evidence attached.
 */
test.describe('Known planted defects (problem_user)', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login(USERS.problem, PASSWORD);
  });

  test('every product shows a distinct image', async ({ page }) => {
    test.fail(true, 'Planted defect: problem_user renders the same image for every product.');
    const sources = await new InventoryPage(page).imageSources();
    expect(new Set(sources).size).toBe(sources.length);
  });

  test('price low to high is ascending', async ({ page }) => {
    test.fail(true, 'Planted defect: sorting does not work for problem_user.');
    const inventory = new InventoryPage(page);
    await inventory.sortBy('lohi');
    const prices = await inventory.prices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});
