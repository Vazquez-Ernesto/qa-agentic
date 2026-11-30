import { test, expect } from '../../fixtures.ts';
import { LoginPage } from '../../pages/login-page.ts';
import { InventoryPage } from '../../pages/inventory-page.ts';
import { PASSWORD, USERS } from '../../data/saucedemo-users.ts';

const ascending = (a: number, b: number) => a - b;

test.describe('Sorting', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login(USERS.standard, PASSWORD);
  });

  test('price low to high is ascending', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.sortBy('lohi');
    const prices = await inventory.prices();
    expect(prices).toEqual([...prices].sort(ascending));
  });

  test('price high to low is descending', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.sortBy('hilo');
    const prices = await inventory.prices();
    expect(prices).toEqual([...prices].sort(ascending).reverse());
  });

  test('name Z to A is descending', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.sortBy('za');
    const names = await inventory.names();
    expect(names).toEqual([...names].sort().reverse());
  });
});
