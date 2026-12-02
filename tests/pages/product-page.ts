import { expect, type Locator, type Page } from '@playwright/test';
import { parsePrice } from './inventory-page.ts';

export class ProductPage {
  readonly page: Page;
  readonly price: Locator;
  readonly addToCartButton: Locator;
  readonly backToProducts: Locator;

  constructor(page: Page) {
    this.page = page;
    this.price = page.getByTestId('inventory-item-price');
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.backToProducts = page.getByTestId('back-to-products');
  }

  /**
   * SauceDemo is a SPA: the URL changes before the detail view renders, and the list uses the same
   * price test id. Wait for an element only the detail view has, then require exactly one price.
   */
  async priceValue(): Promise<number> {
    await expect(this.backToProducts).toBeVisible();
    await expect(this.price).toHaveCount(1);
    return parsePrice((await this.price.textContent()) ?? '');
  }
}
