import { ApiError, fail, json, readBody, requireSameOrigin } from './public-http.js';

// Explicit identity mapping; accessory variants can use their existing website
// product ID (e.g. P01) as their Shopify SKU. Never match products by title.
const handles = { 'the-button': 'button-moon-silver', 'twist-studio-shell': 'twist', 'button-twist-launch': 'button-twist-launch' };
const screens = ['button', 'heart', 'star', 'monogram', 'photo', 'profile', 'pet'];
const coreId = 'button-moon-silver';
const launchSetId = 'button-twist-launch';
const launchDiscountCode = 'LAUNCHSET20';
const bundleFor = id => id === coreId ? 'Device only' : id === 'button-twist-launch' ? 'Button + Twist' : 'Accessory only';
export const shopifyEnabled = env => Boolean(env.SHOPIFY_STORE_DOMAIN);

function settings(env) {
  const domain = env.SHOPIFY_STORE_DOMAIN;
  if (!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(domain || '') || !env.SHOPIFY_STOREFRONT_PUBLIC_TOKEN) {
    fail(503, 'shopify_unavailable', 'The shop is temporarily unavailable. Please try again.');
  }
  const version = env.SHOPIFY_API_VERSION || '2026-10';
  if (!/^20\d{2}-(01|04|07|10)$/.test(version)) fail(503, 'shopify_unavailable', 'The shop is temporarily unavailable.');
  return { domain, version };
}

export async function storefront(env, query, variables = {}) {
  const { domain, version } = settings(env);
  try {
    const response = await fetch(`https://${domain}/api/${version}/graphql.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': env.SHOPIFY_STOREFRONT_PUBLIC_TOKEN },
      body: JSON.stringify({ query, variables }), signal: AbortSignal.timeout(15000),
    });
    const result = await response.json();
    if (!response.ok || result.errors?.length || !result.data) throw new Error();
    return result.data;
  } catch { fail(502, 'shopify_unavailable', 'The shop is temporarily unavailable. Please refresh before purchasing.'); }
}

const catalogQuery = `query WebsiteCatalog($after: String) @inContext(country: US, language: EN) {
  products(first: 40, after: $after) {
    pageInfo { hasNextPage endCursor }
    nodes { id handle title description productType availableForSale
      featuredImage { url altText }
      images(first: 12) { nodes { url altText } }
      variants(first: 100) { pageInfo { hasNextPage } nodes {
        id title sku availableForSale quantityAvailable selectedOptions { name value }
        price { amount currencyCode } image { url altText }
      } }
    }
  }
}`;

const policyTypes = ['privacyPolicy', 'refundPolicy', 'shippingPolicy', 'termsOfService', 'contactInformation', 'legalNotice'];

async function readShopifyPolicies(env) {
  const { domain } = settings(env);
  const { shop } = await storefront(env, 'query WebsitePolicies @inContext(country: US, language: EN) { shop { primaryDomain { host } ' +
    policyTypes.map(type => type + ' { title url }').join(' ') + ' } }');
  const hosts = new Set([domain, shop.primaryDomain?.host, 'checkout.shopify.com']);
  return policyTypes.flatMap(type => {
    const policy = shop[type];
    if (typeof policy?.title !== 'string' || !policy.title.trim()) return [];
    try {
      const url = new URL(policy.url);
      if (url.protocol !== 'https:' || !hosts.has(url.hostname) || url.port || url.username || url.password || !/^(?:\/\d+)?\/policies\/[^/]+$/.test(url.pathname)) return [];
      return [{ type, title: policy.title.trim(), url: url.href }];
    } catch { return []; }
  });
}

export async function readShopifyCatalog(env) {
  const products = [], catalog = [];
  let after = null;
  for (let page = 0; page < 25; page++) {
    const data = await storefront(env, catalogQuery, { after });
    for (const product of data.products.nodes) {
      const skuIds = [...new Set(product.variants.nodes.map(v => v.sku).filter(sku => /^P\d{2}(?:-[a-z]+)?$/.test(sku || '')))];
      const id = handles[product.handle] || (skuIds.length === 1 ? skuIds[0] : null);
      if (!id) continue;
      const displayOnly = product.productType === 'Website preview';
      if (products.some(p => p.id === id) || product.variants.pageInfo.hasNextPage) fail(503, 'catalog_configuration', 'A product needs to be reviewed before purchasing.');
      const variants = product.variants.nodes.map(v => {
        const unitAmount = Math.round(Number(v.price.amount) * 100);
        if (!Number.isSafeInteger(unitAmount) || unitAmount < 0 || v.price.currencyCode !== 'USD') fail(503, 'catalog_configuration', 'Product pricing needs to be reviewed.');
        const name = v.title === 'Default Title' ? 'Original' : v.title;
        catalog.push({ productid: id, variant: name, bundle: bundleFor(id), name: product.title,
          shopifyVariantId: v.id, unitAmount, currency: 'usd', screens,
          inventoryQuantity: v.quantityAvailable, status: displayOnly ? 'preview' : v.availableForSale ? 'available' : 'sold-out' });
        return { name, shopifyVariantId: v.id, price: unitAmount / 100,
          image: v.image?.url || product.featuredImage?.url || '', alt: v.image?.altText || product.title,
          availableForSale: v.availableForSale, inventoryQuantity: v.quantityAvailable };
      });
      if (!variants.length) continue;
      products.push({ id, handle: product.handle, shopifyId: product.id, name: product.title,
        description: product.description, image: product.featuredImage?.url || '',
        gallery: product.images.nodes.map(img => img.url), variants,
        price: Math.min(...variants.map(v => v.price)), displayOnly,
        category: id === coreId ? 'Hardware' : displayOnly ? undefined : product.productType || 'Accessories' });
    }
    if (!data.products.pageInfo.hasNextPage) return { products, catalog };
    after = data.products.pageInfo.endCursor;
  }
  fail(503, 'catalog_configuration', 'The catalog is too large to load. Please contact the studio.');
}

async function quote(env, body) {
  if (!Array.isArray(body.items) || !body.items.length || body.items.length > 50) fail(400, 'invalid_items', 'Review your bag before checkout.');
  const { catalog } = await readShopifyCatalog(env), quantities = new Map();
  const items = body.items.map(item => {
    if (!item || typeof item !== 'object' || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99 || !screens.includes(item.screen || 'button')) fail(400, 'invalid_items', 'Check your selected quantities and options.');
    const row = catalog.find(row => row.productid === item.productid && row.variant === item.variant && row.bundle === item.bundle);
    if (!row || row.status !== 'available') fail(409, 'unavailable_item', 'A selected item is no longer available. Please review your bag.');
    if (item.expectedUnitAmount !== undefined && item.expectedUnitAmount !== row.unitAmount) fail(409, 'price_changed', 'The price changed. Refresh your order review.');
    const quantity = (quantities.get(row.shopifyVariantId) || 0) + item.quantity;
    quantities.set(row.shopifyVariantId, quantity);
    if (quantity > 99) fail(400, 'invalid_items', 'Check your selected quantities.');
    // Shopify's cart response is authoritative about quantity limits, including
    // products configured to continue selling beyond their inventory.
    return { ...row, quantity: item.quantity, screen: item.screen || 'button', lineTotal: row.unitAmount * item.quantity };
  });
  return { items, currency: 'usd', subtotal: items.reduce((sum, item) => sum + item.lineTotal, 0) };
}

export function validShopifyCheckout(url, domain) {
  try { const parsed = new URL(url); return parsed.protocol === 'https:' && parsed.hostname === domain && !parsed.username && !parsed.password && /^\/(?:cart\/c\/|checkouts\/)/.test(parsed.pathname); } catch { return false; }
}

async function createCart(env, body) {
  if (!Array.isArray(body.items) || body.items.some(item => !item || !Number.isSafeInteger(item.expectedUnitAmount))) fail(400, 'review_required', 'Review current prices before checkout.');
  const review = await quote(env, body);
  const discountCode = body.discountCode;
  if (discountCode !== undefined &&
      (discountCode !== launchDiscountCode || !review.items.some(item => item.productid === launchSetId))) {
    fail(400, 'invalid_discount', 'This offer applies to the Button + Twist launch set.');
  }
  const data = await storefront(env, `mutation WebsiteCart($input: CartInput!) @inContext(country: US, language: EN) {
    cartCreate(input: $input) { userErrors { code message } warnings { code message }
      cart { id checkoutUrl cost { subtotalAmount { amount currencyCode } }
        lines(first: 100) { nodes { quantity merchandise { ... on ProductVariant { id } } } }
      }
    }
  }`, { input: { buyerIdentity: { countryCode: 'US' }, lines: review.items.map(item => ({
    merchandiseId: item.shopifyVariantId, quantity: item.quantity,
    attributes: item.productid === coreId ? [{ key: 'Screen', value: item.screen }] : [],
  })) } });
  const result = data.cartCreate, cart = result?.cart;
  if (!cart || result.userErrors?.length || result.warnings?.length) fail(409, 'unavailable_item', 'Shopify could not accept every item. Refresh your bag and try again.');
  const expected = new Map(), actual = new Map();
  for (const item of review.items) expected.set(item.shopifyVariantId, (expected.get(item.shopifyVariantId) || 0) + item.quantity);
  for (const line of cart.lines.nodes) actual.set(line.merchandise.id, (actual.get(line.merchandise.id) || 0) + line.quantity);
  if (expected.size !== actual.size || [...expected].some(([id, quantity]) => actual.get(id) !== quantity)) fail(409, 'unavailable_item', 'Shopify adjusted your selection. Please review your bag.');
  if (cart.cost.subtotalAmount.currencyCode !== 'USD' || Math.round(Number(cart.cost.subtotalAmount.amount) * 100) !== review.subtotal) fail(409, 'price_changed', 'Shopify updated the price. Refresh your order review.');
  let checkoutUrl = cart.checkoutUrl;
  if (discountCode) {
    const { cartDiscountCodesUpdate: discounted } = await storefront(env, `mutation WebsiteCartDiscount($cartId: ID!, $discountCodes: [String!]!) @inContext(country: US, language: EN) {
      cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
        userErrors { code message }
        cart { checkoutUrl discountCodes { code applicable } }
      }
    }`, { cartId: cart.id, discountCodes: [discountCode] });
    if (discounted?.userErrors?.length ||
        !discounted?.cart?.discountCodes?.some(code => code.code === discountCode && code.applicable)) {
      fail(409, 'discount_unavailable', 'Shopify could not apply the event discount. You can return to checkout without the offer.');
    }
    checkoutUrl = discounted.cart.checkoutUrl;
  }
  if (!validShopifyCheckout(checkoutUrl, settings(env).domain)) fail(502, 'checkout_unavailable', 'The checkout link could not be verified.');
  return json({ url: checkoutUrl });
}

export async function handleShopifyRequest(request, env) {
  const path = new URL(request.url).pathname.replace(/\/$/, '');
  if (!shopifyEnabled(env) || !['/api/store/status', '/api/store/policies', '/api/checkout/quote', '/api/checkout'].includes(path)) return null;
  try {
    if (path === '/api/store/policies' && request.method === 'GET') return json({ policies: await readShopifyPolicies(env) });
    if (path === '/api/store/status' && request.method === 'GET') {
      const data = await readShopifyCatalog(env);
      return json({ provider: 'shopify', catalogAvailable: true, checkoutAvailable: data.catalog.some(row => row.status === 'available'),
        // API connectivity is not evidence that merchant payment setup is done.
        paymentsAvailable: null, emailAvailable: false, storeDomain: settings(env).domain, ...data });
    }
    if (request.method === 'POST' && ['/api/checkout/quote', '/api/checkout'].includes(path)) {
      requireSameOrigin(request);
      const body = await readBody(request);
      if (path === '/api/checkout/quote') return json(await quote(env, body));
      if (path === '/api/checkout') return await createCart(env, body);
    }
    return json({ error: { code: 'method_not_allowed', message: 'Method not allowed.' } }, 405);
  } catch (error) {
    if (path === '/api/store/status') return json({ provider: 'shopify', catalogAvailable: false, checkoutAvailable: false, catalog: [], products: [],
      reason: 'The shop is temporarily unavailable. Please refresh before purchasing.' });
    if (error instanceof ApiError) return json({ error: { code: error.code, message: error.message } }, error.status);
    return json({ error: { code: 'shopify_unavailable', message: 'The shop is temporarily unavailable.' } }, 503);
  }
}
