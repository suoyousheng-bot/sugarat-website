import '../public/sugar-offers.js';
import { brandName } from './branding.js';

const offers = globalThis.SugarOffer;
const retiredPageIds = new Set(['PAGE01', 'PAGE02']);
/** Merchant-approved catalog only. Never derive payable prices from browser data or planned launch prices. */
export function readCatalog(env) {
  let entries;
  try { entries = JSON.parse(env.CHECKOUT_CATALOG_JSON || '[]'); } catch { return []; }
  if (!Array.isArray(entries) || !entries.length || entries.length > 500) return [];
  const keys = new Set();
  for (const entry of entries) {
    const displayOnly = entry && offers.has(entry.productid) && !entry.priceId &&
      (entry.inventoryQuantity === 0 || ['sold-out', 'preorder', 'study'].includes(entry.status));
    if (!entry || ['productid','variant','bundle','name'].some(key => typeof entry[key] !== 'string' || !entry[key].trim() || entry[key].length > 160)
      || (!displayOnly && !/^price_[A-Za-z0-9]+$/.test(entry.priceId || '')) || entry.currency !== 'usd'
      || (offers.has(entry.productid) && entry.inventoryQuantity !== undefined &&
        (!Number.isSafeInteger(entry.inventoryQuantity) || entry.inventoryQuantity < 0))
      || !Number.isSafeInteger(entry.unitAmount) || entry.unitAmount < 1 || entry.unitAmount > 10000000
      || !Array.isArray(entry.screens) || !entry.screens.length || entry.screens.some(x => !['button','heart','star','monogram','photo','profile','pet'].includes(x))) return [];
    const key = JSON.stringify([entry.productid,entry.variant,entry.bundle]);
    if (keys.has(key)) return [];
    keys.add(key);
  }
  return entries.filter(validCatalogOffer);
}
function validCatalogOffer(entry) {
  if (retiredPageIds.has(entry.productid)) return false;
  if (!offers.has(entry.productid)) {
    // Retired Button packages may also survive under old merchant SKU identifiers.
    const option = entry.bundle.trim().toLowerCase();
    if (/\b(bundle|combo)\b|^(complete |full |starter )?(set|kit)$/.test(option)) return false;
    const includesBoth = /\b(button|device|hardware|screen|core)\b/.test(option) &&
      /\b(accessor(?:y|ies)|covers?|cases?|charms?)\b/.test(option) &&
      /[+&/]|\b(with|and|plus|includes?)\b/.test(option);
    return !includesBoth;
  }
  return offers.validSelection(entry.productid, entry.variant, entry.bundle) &&
    entry.currency === 'usd';
}

export function payable(entry, entries) {
  return validCatalogOffer(entry) && /^price_[A-Za-z0-9]+$/.test(entry.priceId || '') &&
    (!offers.has(entry.productid) ||
    offers.status(entry.productid, entry.variant, entry.bundle, entries) === 'available');
}

export function safeCatalog(entries, checkoutAvailable) {
  return entries.filter(entry => validCatalogOffer(entry) && (checkoutAvailable || offers.has(entry.productid))).map(entry => {
    const {productid, variant, bundle, name, unitAmount, currency, screens} = entry;
    let status = offers.has(productid) ? offers.status(productid, variant, bundle, entries) : 'available';
    if (!checkoutAvailable && status === 'available') status = 'preorder';
    const displayedAmount = offers.has(productid) ? offers.price(productid, bundle) * 100 : unitAmount;
    return {productid, variant, bundle, name:brandName(name), unitAmount:displayedAmount, currency, screens, status};
  });
}
export function quoteItems(rawItems, catalog) {
  if (!Array.isArray(rawItems) || !rawItems.length || rawItems.length > 30) throw new Error('invalid_items');
  const merged = new Map();
  for (const raw of rawItems) {
    if (!raw || !Number.isInteger(raw.quantity) || raw.quantity < 1 || raw.quantity > 99) throw new Error('invalid_items');
    const entry = catalog.find(p => p.productid === raw.productid && p.variant === raw.variant && p.bundle === raw.bundle);
    if (!entry || !payable(entry, catalog) || !entry.screens.includes(raw.screen)) throw new Error('unavailable_item');
    if (raw.expectedUnitAmount !== undefined && raw.expectedUnitAmount !== entry.unitAmount) throw new Error('price_changed');
    const key = JSON.stringify([raw.productid,raw.variant,raw.bundle,raw.screen]);
    const quantity = raw.quantity + (merged.get(key)?.quantity || 0);
    if (quantity > 99) throw new Error('invalid_items');
    merged.set(key, {productid:entry.productid,variant:entry.variant,bundle:entry.bundle,screen:raw.screen,quantity,
      name:entry.name,unitAmount:entry.unitAmount,currency:entry.currency,lineTotal:entry.unitAmount*quantity,priceId:entry.priceId});
  }
  const items = [...merged.values()].sort((a,b)=>JSON.stringify([a.productid,a.variant,a.bundle,a.screen]).localeCompare(JSON.stringify([b.productid,b.variant,b.bundle,b.screen])));
  const currency = items[0].currency;
  if (items.some(item=>item.currency!==currency)) throw new Error('mixed_currencies');
  const subtotal = items.reduce((sum,item)=>sum+item.lineTotal,0);
  if (!Number.isSafeInteger(subtotal) || subtotal>99999999) throw new Error('invalid_items');
  return {items,subtotal,currency,shipping:'calculated_at_checkout',tax:'calculated_at_checkout'};
}
