export const colors = [
    { slug: 'random', name: 'Assorted', a: '#ad86c2', b: '#acc6e1', c: '#f1e591' },
    { slug: 'berry-taro', name: 'Berry Taro', a: '#e9bcd7', b: '#ad86c2' },
    { slug: 'mist-cocoa', name: 'Mist Cocoa', a: '#acc6e1', b: '#725347' },
    { slug: 'cherry-milk', name: 'Cherry Milk', a: '#bc314e', b: '#f0bfd0' },
    { slug: 'cobalt-cream', name: 'Cobalt Cream', a: '#364aaa', b: '#f1e591' },
    { slug: 'graphite-citron', name: 'Graphite Citron', a: '#686969', b: '#dde45a' }
  ];

export const tiers = [
    { min: 1, label: '1–99', regular: 149 },
    { min: 100, label: '100–299', regular: 139 },
    { min: 300, label: '300+', regular: 129 }
  ];
export const maxUnits = 100000;
export const engravingRate = 5;
export const savingsPerSet = 20;
export const terms = 'USD. Shipping, duties and taxes are extra. Shell availability and final quote subject to confirmation.';

export function readQuantity(raw) {
  const value = String(raw).trim();
  if (!value) return NaN;
  const n = Number(value);
  return Number.isSafeInteger(n) && n >= 0 && n <= maxUnits ? n : NaN;
}

export function calculate(values, engraved) {
  const units = values.reduce((sum, raw) => sum + readQuantity(raw), 0);
  if (!Number.isSafeInteger(units) || units < 1 || units > maxUnits) {
    return { valid: false, units, total: null, eligible: false };
  }
  const tier = tiers.reduce((active, entry) => units >= entry.min ? entry : active, tiers[0]);
  const eligible = units >= 100;
  const engraving = eligible && engraved ? units * engravingRate : 0;
  const unitPrice = tier.regular - savingsPerSet;
  return { valid: true, units, eligible, unitPrice, engraving,
    regularSubtotal: units * tier.regular, savings: units * savingsPerSet,
    productSubtotal: units * unitPrice, total: units * unitPrice + engraving };
}
