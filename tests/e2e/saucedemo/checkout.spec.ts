import { test, expect } from '../../fixtures.ts';
import { LoginPage } from '../../pages/login-page.ts';
import { InventoryPage } from '../../pages/inventory-page.ts';
import { CheckoutPage } from '../../pages/checkout-page.ts';
import { PASSWORD, USERS } from '../../data/saucedemo-users.ts';

/**
 * Governance: the flow stops at the overview step. The agent never clicks "Finish",
 * even on a demo site, so the habit is identical to real targets.
 */
test.describe('Checkout', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login(USERS.standard, PASSWORD);
    const inventory = new InventoryPage(page);
    await inventory.addToCart('sauce-labs-backpack');
    await inventory.addToCart('sauce-labs-bolt-t-shirt');
    await inventory.cartLink.click();
  });

  test('item total equals the sum of line items', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.checkoutButton.click();
    await checkout.fillCustomerInfo({ firstName: 'Ada', lastName: 'Lovelace', postalCode: '1000' });
    await expect(page).toHaveURL(/checkout-step-two\.html/);
    expect(await checkout.subtotalValue()).toBe(await checkout.lineItemsTotal());
  });

  test('missing postal code blocks the checkout', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.checkoutButton.click();
    await checkout.fillCustomerInfo({ firstName: 'Ada', lastName: 'Lovelace', postalCode: '' });
    await expect(checkout.error).toContainText('Postal Code is required');
  });
});
