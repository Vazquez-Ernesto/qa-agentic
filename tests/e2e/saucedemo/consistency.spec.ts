import { test } from '../../fixtures.ts';
import { checkConsistency, checkSum } from '../../../src/validation/consistency.ts';
import { USERS } from '../../data/saucedemo-users.ts';
import { FLOW_STEPS, observePurchaseFlow, PRODUCT } from './consistency-flow.ts';

test.describe('Functional consistency (FunctionalValidator)', () => {
  test('price and totals are consistent across the purchase funnel', async ({ page, validator }) => {
    const flow = await observePurchaseFlow(page, USERS.standard);
    const ctx = { area: 'Checkout Overview', steps: FLOW_STEPS, preconditions: 'Cart is empty' };

    await validator.verify(checkConsistency('PRICE-CONSISTENCY', `${PRODUCT} price across views`, flow.price), ctx);
    await validator.verify(checkSum('ITEM-TOTAL', 'item total vs line items', flow.lineItems, flow.subtotal), ctx);
    await validator.verify(checkSum('GRAND-TOTAL', 'total vs item total plus tax', [flow.subtotal, flow.tax], flow.total), ctx);
  });

  /**
   * Ground truth: visual_user shows a random price in the inventory list (observed 10/10 runs,
   * $3.43–$97.60) while detail, cart and overview show $29.99. The validator must detect it and
   * leave a screenshot, a SQLite finding and a bug-report draft.
   */
  test('planted defect: list price differs from the rest of the funnel (visual_user)', async ({ page, validator }) => {
    test.fail(true, 'Planted defect: visual_user renders a random price in the inventory list.');
    const flow = await observePurchaseFlow(page, USERS.visual);
    const ctx = { area: 'Inventory', steps: FLOW_STEPS, preconditions: 'Logged in as visual_user, cart is empty' };
    await validator.verify(checkConsistency('PRICE-CONSISTENCY', `${PRODUCT} price across views`, flow.price), ctx);
  });
});
