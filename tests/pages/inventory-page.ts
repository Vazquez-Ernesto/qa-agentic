import { expect, type Locator, type Page } from '@playwright/test';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage {
  readonly page: Page;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly itemImages: Locator;
  readonly sort: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.itemImages = page.locator('.inventory_item_img img');
    this.sort = page.getByTestId('product-sort-container');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
  }

  /** Price shown in the product card whose name matches exactly. */
  async priceOf(productName: string): Promise<number> {
    await this.waitForItems();
    const card = this.items.filter({ has: this.page.getByTestId('inventory-item-name').getByText(productName, { exact: true }) });
    return parsePrice((await card.getByTestId('inventory-item-price').textContent()) ?? '');
  }

  async openProduct(productName: string): Promise<void> {
    await this.itemNames.getByText(productName, { exact: true }).click();
  }

  async addToCart(productSlug: string): Promise<void> {
    await this.page.getByTestId(`add-to-cart-${productSlug}`).click();
  }

  async removeFromCart(productSlug: string): Promise<void> {
    await this.page.getByTestId(`remove-${productSlug}`).click();
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sort.selectOption(option);
  }

  /** Guards every list oracle: an empty list would make "is sorted"/"is unique" vacuously true. */
  async waitForItems(): Promise<void> {
    await expect(this.items.first()).toBeVisible();
  }

  async prices(): Promise<number[]> {
    await this.waitForItems();
    const texts = await this.itemPrices.allTextContents();
    expect(texts.length, 'price list must not be empty').toBeGreaterThan(0);
    return texts.map(parsePrice);
  }

  async names(): Promise<string[]> {
    await this.waitForItems();
    const names = await this.itemNames.allTextContents();
    expect(names.length, 'name list must not be empty').toBeGreaterThan(0);
    return names;
  }

  async imageSources(): Promise<(string | null)[]> {
    await this.waitForItems();
    const sources = await this.itemImages.evaluateAll((imgs) =>
      imgs.map((img) => (img as HTMLImageElement).getAttribute('src')),
    );
    expect(sources.length, 'image list must not be empty').toBeGreaterThan(0);
    return sources;
  }
}

export function parsePrice(text: string): number {
  const value = Number(text.replace(/[^0-9.]/g, ''));
  if (Number.isNaN(value)) throw new Error(`Cannot parse price from "${text}"`);
  return value;
}
