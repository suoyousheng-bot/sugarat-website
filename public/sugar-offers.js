/* US storefront offers shared by the product pages and checkout worker. */
(() => {
  'use strict';
  const styles = new Map([
    ["P01", { price: 40, variants: ["Cream Polka", "Peach Glow", "Black Polka", "Pearl White"] }],
    ["P13", { price: 20, variants: ["Bubblegum"] }],
    ["P15", { price: 40, variants: ["Cocoa Polka / Blue"] }],
    ["P26", { price: 50, variants: ["Layered Colors"] }],
    ["P23", { price: 60, variants: ["Blush"] }],
    ["P05-ticket", { price: 50, variants: ["Paper / Silver"] }],
    ["P18", { price: 30, variants: ["Mint / Hot Pink"] }],
    ["P21", { price: 20, variants: ["Mint Polka", "Cocoa Stars", "Blue Gingham"] }],
    ["P03", { price: 50, variants: ["Silver / Blush"] }],
    ["P05-denim", { price: 40, variants: ["Indigo Remix"] }],
    ["P02", { price: 40, variants: ["Pistachio", "Blush Lace", "Porcelain", "Olive / Pink", "Rose Pink", "Blush / Blue", "Blush / Violet"] }],
    ["P12", { price: 40, variants: ["Washed Blue", "Violet Plaid"] }],
    ["P06", { price: 40, variants: ["Silver Polka", "Blush Gingham"] }],
    ["P22", { price: 30, variants: ["Lilac Heart"] }],
    ["P04", { price: 40, variants: ["Leopard / Olive"] }],
    ["P05-collage", { price: 50, variants: ["Golden Collage"] }],
    ["P07", { price: 40, variants: ["Garden Cream"] }],
    ["P08", { price: 60, variants: ["Sky / Shell"] }],
    ["P09", { price: 50, variants: ["Cream Check"] }],
    ["P10", { price: 30, variants: ["Cream / Silver", "Pink Edge"] }],
    ["P11", { price: 40, variants: ["Color Play"] }],
    ["P14", { price: 40, variants: ["Silver / Black"] }],
    ["P16", { price: 40, variants: ["Scarlet", "Electric Blue"] }],
    ["P17", { price: 50, variants: ["Crimson / Black"] }],
    ["P19", { price: 40, variants: ["Soft Cream"] }],
    ["P20", { price: 50, variants: ["Blush Antique"] }],
    ["P24", { price: 40, variants: ["Orbit Blue"] }],
    ["P25", { price: 50, variants: ["Lilac"] }],
    ["P27", { price: 60, variants: ["Night Bloom"] }],
    ["P28", { price: 60, variants: ["Tangerine"] }],
    ["P29", { price: 60, variants: ["Blue Leaf"] }],
    ["P30", { price: 60, variants: ["Berry Violet"] }],
    ["P31", { price: 60, variants: ["Vermilion"] }],
    ["P32", { price: 60, variants: ["Green Swirl"] }],
    ["P33", { price: 45, variants: ["Cherry Soda", "Cobalt Pop", "Graphite Acid", "Violet Ice"] }],
    ["P34", { price: 45, variants: ["Smoke Silver"] }],
  ]);
  const DEVICE_BUNDLE = 'Device only';
  const ACCESSORY = 'Accessory only';
  const TWIST_SET = 'Button + Twist';
  const twistSetId = 'button-twist-launch';
  const screens = ['button', 'heart', 'star', 'monogram', 'photo', 'profile', 'pet'];
  const coreImage = 'assets/edition-stories/reverse.webp';
  const finishes = [
    { name: 'Moon Silver', color: '#bbc0c4', image: coreImage, alt: 'Reverse of The Button in Moon Silver' },
    {
      name: 'Butter + Cherry', color: '#f3dc9e', accent: '#a32536', preview: true,
      image: 'assets/core-finishes/butter-cherry.webp?v=studio-2',
      alt: 'Studio rendering of the back of The Button in Butter + Cherry: a butter-yellow body and matching curved clasp with cherry-red lettering'
    },
    {
      name: 'Ice + Cocoa', color: '#a3c8da', accent: '#57382f', preview: true,
      image: 'assets/core-finishes/ice-cocoa.webp?v=studio-2',
      alt: 'Studio rendering of the back of The Button in Ice + Cocoa: an ice-blue body and matching curved clasp with cocoa-brown lettering'
    },
    {
      name: 'Lilac + Grape', color: '#c6abd5', accent: '#50325f', preview: true,
      image: 'assets/core-finishes/lilac-grape.webp?v=studio-2',
      alt: 'Studio rendering of the back of The Button in Lilac + Grape: a lilac body and matching curved clasp with grape-purple lettering'
    }
  ];
  const core = {
    id: 'button-moon-silver', name: 'The Button', price: 89,
    category: 'Hardware', pattern: 'Moon Silver', colors: finishes.map(finish => finish.color), image: coreImage,
    variants: finishes,
    gallery: [coreImage, 'assets/edition-stories/screen.webp', 'assets/edition-intake/rim.webp', 'assets/edition-home/button-silver-portrait.webp'],
    description: 'A small round screen to wear and make your own. Put a picture on its face, then move the same Button from one cover to another.',
    story: 'The face is yours to change. Put a picture on the screen, try a play, or explore the firmware with the open-source community.',
    details: ['One The Button device in Moon Silver', 'Interchangeable wardrobe pieces sold separately']
  };
  const holds = new Map([
    ['P11', 'This is a styling study. The single corsage and its product photograph are being selected.'],
    ['P14', 'The ribbon fan is in development. The studio is confirming the hanging hardware and drop length.'],
    ['P24', 'A headwear study. The studio is testing the mount and how the piece sits when the wearer turns.'],
    ['P25', 'A cap study. The studio is testing the screen attachment before releasing this piece.'],
    ['P26', 'A layered styling study. The studio is finalizing the individual belt, its length and frame colour.']
  ]);
  let provider = typeof document === 'undefined' ? 'legacy' : 'loading', catalogAvailable = false, storeDomain = '';
  const shopifyProducts = new Map();
  const variants = id => provider === 'shopify' ? (shopifyProducts.get(id)?.variants || []).map(v => v.name) : id === core.id ? core.variants.filter(finish => !finish.preview).map(finish => finish.name) : [...(styles.get(id)?.variants || [])];
  const has = id => id === core.id || styles.has(id) || shopifyProducts.has(id);
  const holdNote = id => holds.get(id) || '';
  function itemType(id) {
    if (id === core.id) return DEVICE_BUNDLE;
    if (id === twistSetId) return TWIST_SET;
    return styles.has(id) || shopifyProducts.has(id) ? ACCESSORY : null;
  }
  function price(id, type, variant) {
    if (provider === 'loading' || provider === 'unavailable') return null;
    if (provider === 'shopify') {
      if (!catalogAvailable || type !== itemType(id)) return null;
      const product = shopifyProducts.get(id);
      if (product?.displayOnly) return null;
      return variant ? product?.variants.find(v => v.name === variant)?.price ?? null : product?.price ?? null;
    }
    const expected = itemType(id);
    if (!expected || type !== expected) return null;
    return id === core.id ? core.price : styles.get(id)?.price ?? null;
  }
  const validSelection = (id, variant, bundle) => price(id, bundle, variant) !== null && variants(id).includes(variant);
  function buttonSet(variant, quantity = 1) {
    const item = { productid: twistSetId, variant, bundle: TWIST_SET, screen: 'button', quantity };
    const unitPrice = provider === 'shopify' ? price(item.productid, item.bundle, variant) : null;
    const availability = provider === 'shopify' || provider === 'loading'
      ? status(item.productid, variant, item.bundle) : 'unavailable';
    return {
      item, status: availability,
      subtotal: unitPrice === null ? null : Math.round(unitPrice * 100) * quantity,
    };
  }
  let releases = [];
  function status(id, variant, bundle, rows = releases) {
    if (provider === 'loading') return 'loading';
    if (provider === 'unavailable' || (provider === 'shopify' && !catalogAvailable)) return 'unavailable';
    if (provider === 'shopify') {
      const row = rows.find(row => row.productid === id && row.variant === variant && row.bundle === bundle);
      return row?.status || 'not-listed';
    }
    if (id === core.id && bundle === DEVICE_BUNDLE && core.variants.some(finish => finish.name === variant && finish.preview)) return 'preview';
    if (!validSelection(id, variant, bundle) || holds.has(id)) return 'study';
    const row = rows.find(item => item.productid === id && item.variant === variant && item.bundle === bundle);
    if (!row) return 'preorder';
    if (row.status === 'sold-out' || row.inventoryQuantity === 0) return 'sold-out';
    if (row.status === 'study') return 'study';
    if (row.status === 'preorder') return 'preorder';
    if (row.status && row.status !== 'available') return 'preorder';
    return row.currency === 'usd' && row.unitAmount === price(id, bundle) * 100 ? 'available' : 'preorder';
  }
  function launchFinishInStock(id, variant, bundle) {
    if (provider !== 'legacy') return status(id, variant, bundle) === 'available';
    if (id !== core.id || !validSelection(id, variant, bundle)) return false;
    const release = releases.find(row => row.productid === id && row.variant === variant && row.bundle === bundle);
    // Moon Silver is the launch stock. Any explicit merchant release overrides that default.
    return !release || status(id, variant, bundle) === 'available';
  }
  function reserveHref(item) {
    const id = item?.productid || item?.productId || item?.id;
    if (!has(id)) return '#/shop';
    const type = Object.hasOwn(item, 'bundle') ? item.bundle : itemType(id);
    const quantity = Number(item.quantity ?? 1);
    const screen = item.screen || 'button';
    if (status(id, item.variant, type) !== 'preorder' ||
        !Number.isInteger(quantity) || quantity < 1 || quantity > 99 ||
        (type === DEVICE_BUNDLE && !screens.includes(screen))) {
      return '#/product/' + encodeURIComponent(id);
    }
    const query = new URLSearchParams({ product: id, variant: item.variant, quantity: String(quantity) });
    if (type === DEVICE_BUNDLE) query.set('screen', screen);
    return '#/preorder?' + query.toString();
  }
  function setReleases(rows) {
    if (!Array.isArray(rows)) return;
    const changed = JSON.stringify(releases) !== JSON.stringify(rows);
    releases = rows;
    if (changed && typeof window !== 'undefined') window.dispatchEvent(new Event('sugar:releases'));
  }
  let inFlight;
  function setStore(data) {
    provider = data.provider === 'shopify' ? 'shopify' : 'legacy';
    catalogAvailable = data.catalogAvailable !== false;
    storeDomain = data.storeDomain || '';
    if (provider === 'shopify') {
      shopifyProducts.clear();
      for (const product of data.products || []) {
        shopifyProducts.set(product.id, product);
        const existing = product.id === core.id ? core : (window.BINEU_PRODUCTS || []).find(p => p.id === product.id);
        if (existing?.id === 'twist') {
          // Keep the editorial palette even when some colours are unavailable.
          const finishes = existing.variants.map(finish => {
            const live = product.variants.find(variant => variant.name === finish.name);
            if (!live) return finish;
            const hasColorPhoto = live.image && live.image !== product.image;
            return { ...finish, ...live, image: hasColorPhoto ? live.image : finish.image, alt: hasColorPhoto ? live.alt : finish.alt };
          });
          const gallery = [...(existing.gallery || [])];
          for (const image of product.gallery || []) if (!gallery.includes(image)) gallery.push(image);
          Object.assign(existing, product, { variants: finishes, gallery });
        } else if (existing) Object.assign(existing, product);
        else window.BINEU_PRODUCTS?.push(product);
      }
    }
    // Always notify after catalog identity, media or price changes, even if
    // the inventory rows themselves are unchanged.
    releases = Array.isArray(data.catalog) ? data.catalog : [];
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('sugar:releases'));
    return data;
  }
  function loadReleases() {
    if (!inFlight) inFlight = fetch('/api/store/status', { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(response => { if (!response.ok) throw new Error(); return response.json(); })
      .then(setStore)
      .catch(() => { provider = 'unavailable'; catalogAvailable = false; releases = []; window.dispatchEvent(new Event('sugar:releases')); return null; })
      .finally(() => { inFlight = undefined; });
    return inFlight;
  }
  const offers = { core, DEVICE_BUNDLE, ACCESSORY, itemType, has, variants, screens, holdNote, price, validSelection, status, buttonSet, launchFinishInStock, reserveHref, setReleases, setStore, loadReleases,
    // The original 3D assembly reads its colours here. Use the same product
    // that receives Shopify updates, retaining the editorial material palette.
    get twist() { return typeof window === 'undefined' ? undefined : window.BINEU_PRODUCTS?.find(product => product.id === 'twist'); },
    get provider() { return provider; }, get storeDomain() { return storeDomain; } };
  globalThis.SugarOffer = offers;
  if (typeof document !== 'undefined') {
    window.SugarOffer = offers;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadReleases, { once: true });
    else loadReleases();
    window.addEventListener('pageshow', event => { if (event.persisted) loadReleases(); });
  }
})();
