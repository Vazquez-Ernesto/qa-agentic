import type { Locator, Page } from '@playwright/test';
import { parsePrice } from './inventory-page.ts';

export interface CustomerInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export class CheckoutPage {
  readonly page: Page;
  readonly checkoutButton: Locator;
  readonly continueButton: Locator;
  readonly error: Locator;
  readonly itemPrices: Locator;
  readonly subtotal: Locator;

  constructor(page: Page) {
    this.page = page;
    this.checkoutButton = page.getByTestId('checkout');
    this.continueButton = page.getByTestId('continue');
    this.error = page.getByTestId('error');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.subtotal = page.getByTestId('subtotal-label');
  }

  async fillCustomerInfo(info: CustomerInfo): Promise<void> {
    await this.page.getByTestId('firstName').fill(info.firstName);
    await this.page.getByTestId('lastName').fill(info.lastName);
    await this.page.getByTestId('postalCode').fill(info.postalCode);
    await this.continueButton.click();
  }

  /** The previous page shows prices with the same test id: read only once the cart has loaded. */
  async firstCartPrice(): Promise<number> {
    await this.page.waitForURL(/\/cart\.html/);
    return parsePrice((await this.itemPrices.first().textContent()) ?? '');
  }

  async lineItemsTotal(): Promise<number> {
    const prices = (await this.itemPrices.allTextContents()).map(parsePrice);
    return Math.round(prices.reduce((sum, p) => sum + p, 0) * 100) / 100;
  }

  async subtotalValue(): Promise<number> {
    return parsePrice((await this.subtotal.textContent()) ?? '');
  }

  async taxValue(): Promise<number> {
    return parsePrice((await this.page.getByTestId('tax-label').textContent()) ?? '');
  }

  async totalValue(): Promise<number> {
    return parsePrice((await this.page.getByTestId('total-label').textContent()) ?? '');
  }
}
