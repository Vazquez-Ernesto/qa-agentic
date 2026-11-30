import { test, expect } from '../../fixtures.ts';
import { LoginPage } from '../../pages/login-page.ts';
import { InventoryPage } from '../../pages/inventory-page.ts';
import { PASSWORD, USERS } from '../../data/saucedemo-users.ts';

test.describe('Login', () => {
  test('standard user lands on the inventory', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login(USERS.standard, PASSWORD);
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(new InventoryPage(page).items.first()).toBeVisible();
  });

  test('locked out user sees a lockout error', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login(USERS.lockedOut, PASSWORD);
    await expect(login.error).toContainText('locked out');
  });

  test('empty username is rejected', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login('', PASSWORD);
    await expect(login.error).toContainText('Username is required');
  });

  test('wrong password is rejected', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login(USERS.standard, 'wrong-password');
    await expect(login.error).toContainText('do not match');
  });
});
