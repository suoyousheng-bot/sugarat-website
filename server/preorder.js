import '../public/sugar-offers.js';
import { fail } from './public-http.js';

export function preorderDetails(body, releaseRows) {
  const offers = globalThis.SugarOffer;
  const { productid, variant, bundle, quantity, expectedUnitAmount } = body;
  const screen = body.screen ?? '';
  if (!offers.validSelection(productid, variant, bundle)) {
    fail(400, 'invalid_selection', 'Choose a current item and edition on its product page.');
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99 || typeof screen !== 'string' || (screen && !offers.screens.includes(screen))) {
    fail(400, 'invalid_selection', 'Check the quantity and screen artwork on the product page.');
  }
  const status = offers.status(productid, variant, bundle, releaseRows);
  if (status !== 'preorder') {
    fail(409, 'preorder_closed', 'This selection is no longer taking preorder requests. Return to the piece to see its availability.');
  }
  const row = releaseRows.find(item => item.productid === productid && item.variant === variant && item.bundle === bundle);
  if (screen && row && !row.screens.includes(screen)) {
    fail(400, 'invalid_screen', 'This screen artwork is unavailable for the selected edition.');
  }
  const unitAmount = Math.round(offers.price(productid, bundle) * 100);
  if (!Number.isSafeInteger(unitAmount) || unitAmount < 1) {
    fail(409, 'price_unavailable', 'Pricing is being updated. Check the product page before trying again.');
  }
  if (expectedUnitAmount !== unitAmount) {
    fail(409, 'price_changed', 'The price has changed. Refresh the product page before requesting this piece.');
  }
  return { productid, variant, bundle, quantity, screen, currency: 'usd', unitAmount, subtotal: unitAmount * quantity, chargedAmount: 0 };
}
