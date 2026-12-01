import type { Locator, Page } from '@playwright/test';
import { parsePrice } from './inventory-page.ts';

export class ProductPage {
  readonly page: Page;
  readonly price: Locator;
  readonly addToCartButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.price = page.getByTestId('inventory-item-price');
    this.addToCartButton = page.getByTestId('add-to-cart');
  }

  /** The inventory list uses the same price test id: read only once the detail page has loaded. */
  async priceValue(): Promise<number> {
    await this.page.waitForURL(/\/inventory-item\.html/);
    return parsePrice((await this.price.textContent()) ?? '');
  }
}
