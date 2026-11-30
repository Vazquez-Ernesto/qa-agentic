import { test, expect } from '../../fixtures.ts';
import { LoginPage } from '../../pages/login-page.ts';
import { InventoryPage } from '../../pages/inventory-page.ts';
import { PASSWORD, USERS } from '../../data/saucedemo-users.ts';

test.describe('Cart', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login(USERS.standard, PASSWORD);
  });

  test('badge counts added items', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.addToCart('sauce-labs-backpack');
    await inventory.addToCart('sauce-labs-bike-light');
    await expect(inventory.cartBadge).toHaveText('2');
  });

  test('removing an item decrements the badge', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.addToCart('sauce-labs-backpack');
    await inventory.addToCart('sauce-labs-bike-light');
    await inventory.removeFromCart('sauce-labs-backpack');
    await expect(inventory.cartBadge).toHaveText('1');
  });

  test('cart keeps its content after a reload', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.addToCart('sauce-labs-backpack');
    await page.reload();
    await expect(inventory.cartBadge).toHaveText('1');
  });
});
