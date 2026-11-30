import test from 'node:test';
import assert from 'node:assert/strict';
import { LocalD1 } from '../deploy/local-d1.mjs';
import { handleCommerceRequest } from '../server/commerce-api.js';
import { readCatalog, quoteItems } from '../server/catalog.js';

const offers = globalThis.SugarOffer;
const origin = 'https://shop.example.test';

function setup(config = {}) {
  const DB = new LocalD1();
  const env = { DB, ...config };
  async function post(data, requestOrigin = origin) {
    const response = await handleCommerceRequest(new Request(origin + '/api/intake/preorder', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Origin: requestOrigin },
      body: JSON.stringify(data)
    }), env);
    return { status: response.status, data: await response.json() };
  }
  return { DB, post, rows: () => DB.db.prepare("SELECT * FROM sugarat_correspondence WHERE kind='preorder'").all() };
}

function selection(productid = offers.core.id, bundle = offers.DEVICE_BUNDLE) {
  return {
    submissionId: crypto.randomUUID(), email: 'Test@example.test', productid,
    variant: offers.variants(productid)[0], bundle, quantity: 2, screen: 'heart',
    expectedUnitAmount: offers.price(productid, bundle) * 100
  };
}

test('a zero-charge request persists the exact item type, edition, artwork, quantity and authoritative merchandise total', async () => {
  const s = setup();
  const item = selection();
  const responses = await Promise.all([s.post(item), s.post(item)]);
  assert.deepEqual(responses.map(row => row.status), [200, 200]);
  assert.ok(responses.every(row => row.data.received === true));
  assert.equal(s.rows().length, 1);
  assert.equal(s.rows()[0].email, 'test@example.test');
  const { submissionId, email, expectedUnitAmount, ...selected } = item;
  assert.deepEqual(JSON.parse(s.rows()[0].content_json), {
    ...selected, currency: 'usd', unitAmount: expectedUnitAmount, subtotal: expectedUnitAmount * item.quantity, chargedAmount: 0
  });
  assert.equal((await s.post({ ...item, quantity: 1 })).status, 409);
  assert.equal(s.DB.db.prepare('SELECT count(*) AS n FROM bineu_orders').get().n, 0);
});

test('no request is saved for stale pricing, fake options, quantity errors or foreign origins', async () => {
  const s = setup();
  const item = selection('P01', 'Accessory only');
  for (const invalid of [
    { productid: '__proto__' }, { bundle: 'Device only' }, { bundle: 'Button + accessory', expectedUnitAmount:10900 },
    { bundle: 'Device with cover' }, { variant: 'Other variant' }, { screen: 'new glyph' },
    { quantity: 0 }, { quantity: 1.5 }, { quantity: 100 }, { email: 'bad email' }, { submissionId: 'no' },
    { expectedUnitAmount: 1 }
  ]) {
    const response = await s.post({ ...item, ...invalid });
    assert.ok([400, 409].includes(response.status), JSON.stringify(invalid) + ' returned ' + response.status);
  }
  assert.equal((await s.post(item, 'https://elsewhere.example')).status, 403);
  assert.equal(s.rows().length, 0);
  assert.equal((await s.post({ ...item, screen: '', unitAmount: 1, subtotal: 1 })).status, 200);
  assert.equal(JSON.parse(s.rows()[0].content_json).unitAmount, item.expectedUnitAmount);
});

test('a missing database never returns a preorder confirmation', async () => {
  const s = setup({ DB: undefined });
  const response = await s.post(selection());
  assert.equal(response.status, 503);
  assert.equal(response.data.received, undefined);
});

test('preorders respect styling holds, sold-out variants and active checkout even on direct submissions', async () => {
  const item = selection();
  const row = { productid: item.productid, variant: item.variant, bundle: item.bundle, name: 'The Button', priceId: 'price_moonsilver', unitAmount: item.expectedUnitAmount, currency: 'usd', screens: ['heart'] };
  const sold = setup({ CHECKOUT_CATALOG_JSON: JSON.stringify([{ ...row, inventoryQuantity: 0 }]) });
  assert.equal((await sold.post(item)).status, 409);
  assert.equal((await sold.post(selection('P26', 'Accessory only'))).status, 409);
  assert.equal(sold.rows().length, 0);
  const paid = setup({ APP_ORIGIN: origin, AUTH_SECRET: 'test-private-test-private-test-private', RESEND_API_KEY: 'test', EMAIL_FROM: 'test@example.test',
    STRIPE_SECRET_KEY: 'test', STRIPE_WEBHOOK_SECRET: 'test', CHECKOUT_ENABLED: 'true', CHECKOUT_CATALOG_JSON: JSON.stringify([row]),
    SHIPPING_COUNTRIES_JSON: '["US"]', STRIPE_SHIPPING_RATE_IDS_JSON: '["shr_test"]', STRIPE_AUTOMATIC_TAX: 'true' });
  assert.equal((await paid.post(item)).status, 409);
  assert.equal(paid.rows().length, 0);
  const offline = setup({ CHECKOUT_CATALOG_JSON: JSON.stringify([row]) });
  assert.equal((await offline.post({ ...item, screen: 'star' })).status, 400);
  assert.equal((await offline.post(item)).status, 200);
});

test('future Button finishes remain visible previews and cannot be reserved or sold', async () => {
  const silver = selection();
  const planned = offers.core.variants.filter(finish => finish.preview);
  assert.deepEqual(planned.map(finish => finish.name), ['Butter + Cherry', 'Ice + Cocoa', 'Lilac + Grape']);
  assert.equal(new Set(offers.core.variants.map(finish => finish.image)).size, 4);
  assert.deepEqual(offers.variants(silver.productid), ['Moon Silver']);
  const merchantRow = { productid: silver.productid, variant: silver.variant, bundle: silver.bundle,
    name: 'The Button', priceId: 'price_testfinish', unitAmount: 8900, currency: 'usd',
    status: 'available', screens: ['heart'], inventoryQuantity: 3 };
  const rows = [merchantRow, ...planned.map(finish => ({ ...merchantRow, variant: finish.name }))];
  const env = { CHECKOUT_CATALOG_JSON: JSON.stringify(rows) };
  const store = setup(env);
  assert.deepEqual(readCatalog(env), [merchantRow]);
  for (const { name } of planned) {
    const item = { ...silver, variant: name };
    assert.equal(offers.status(item.productid, name, item.bundle, rows), 'preview');
    assert.equal(offers.reserveHref(item), '#/product/' + silver.productid);
    assert.throws(() => quoteItems([item], rows), /unavailable_item/);
    assert.equal((await store.post(item)).data.error.code, 'invalid_selection');
  }
  assert.equal(store.rows().length, 0);
  assert.equal((await store.post(silver)).status, 200);
  assert.equal(quoteItems([silver], rows).subtotal, 17800);
});

test('explicit merchant inventory and release status take precedence over Moon Silver launch stock', () => {
  const silver = selection();
  const stock = () => offers.launchFinishInStock(silver.productid, silver.variant, silver.bundle);
  try {
    assert.equal(stock(), true);
    for (const state of [{status:'sold-out'}, {inventoryQuantity:0}, {status:'preorder'}, {status:'study'}]) {
      offers.setReleases([{...silver, ...state}]);
      assert.equal(stock(), false);
    }
    offers.setReleases([{...silver, status:'available', currency:'usd', unitAmount:8900}]);
    assert.equal(stock(), true);
    assert.equal(offers.launchFinishInStock(silver.productid, 'Butter + Cherry', silver.bundle), false);
  } finally {
    offers.setReleases([]);
  }
});
