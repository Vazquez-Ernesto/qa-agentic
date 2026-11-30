import type { Page } from '@playwright/test';
import { LoginPage } from '../../pages/login-page.ts';
import { InventoryPage, parsePrice } from '../../pages/inventory-page.ts';
import { ProductPage } from '../../pages/product-page.ts';
import { CheckoutPage } from '../../pages/checkout-page.ts';
import { PASSWORD } from '../../data/saucedemo-users.ts';
import type { Observation } from '../../../src/validation/consistency.ts';

export const PRODUCT = 'Sauce Labs Backpack';

export const FLOW_STEPS = [
  'Open https://www.saucedemo.com',
  'Log in with the demo account',
  `Click on the "${PRODUCT}" product name`,
  'Click on "Add to cart"',
  'Click on the cart icon',
  'Click on "Checkout"',
  'Fill First Name, Last Name and Postal Code and click on "Continue"',
];

export interface FlowObservations {
  price: Observation[];
  lineItems: Observation[];
  subtotal: Observation;
  tax: Observation;
  total: Observation;
}

/** Walks the funnel up to the overview (never "Finish") reading the same product price in every view. */
export async function observePurchaseFlow(page: Page, user: string): Promise<FlowObservations> {
  const login = new LoginPage(page);
  await login.open();
  await login.login(user, PASSWORD);
  const inventory = new InventoryPage(page);
  const listPrice = await inventory.priceOf(PRODUCT);
  await inventory.openProduct(PRODUCT);
  const product = new ProductPage(page);
  const detailPrice = await product.priceValue();
  await product.addToCartButton.click();
  await inventory.cartLink.click();
  const checkout = new CheckoutPage(page);
  const cartPrice = parsePrice((await checkout.itemPrices.first().textContent()) ?? '');
  await checkout.checkoutButton.click();
  await checkout.fillCustomerInfo({ firstName: 'Ada', lastName: 'Lovelace', postalCode: '1000' });
  const earlier: Observation[] = [
    { source: 'inventory list', value: listPrice },
    { source: 'product detail', value: detailPrice },
    { source: 'cart', value: cartPrice },
  ];
  return readOverview(checkout, earlier);
}

async function readOverview(checkout: CheckoutPage, earlier: Observation[]): Promise<FlowObservations> {
  await checkout.subtotal.waitFor();
  const overview = (await checkout.itemPrices.allTextContents()).map(parsePrice);
  return {
    price: [...earlier, { source: 'checkout overview', value: overview[0] }],
    lineItems: overview.map((value, i) => ({ source: `line item ${i + 1}`, value })),
    subtotal: { source: 'item total', value: await checkout.subtotalValue() },
    tax: { source: 'tax', value: await checkout.taxValue() },
    total: { source: 'total', value: await checkout.totalValue() },
  };
}
