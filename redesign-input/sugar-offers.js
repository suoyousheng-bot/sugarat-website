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
  const LAUNCH_BUNDLE = 'Button + Twist';
  const twistVariants = [
    ['Berry Taro', '#F1BBC4', '#B88DC4'],
    ['Mist Cocoa', '#A6BCD8', '#603B30'],
    ['Cherry Milk', '#AC192B', '#F3BFCB'],
    ['Cobalt Cream', '#103AC7', '#FCE48A'],
    ['Graphite Citron', '#6C6B71', '#EDF02F'],
    ['Grape Ice', '#522456', '#B4D6FB']
  ].map(([name, color, accent]) => ({
    name, color, accent, image:'/assets/twist/' + name.toLowerCase().replace(' ', '-') + '.webp',
    alt:'Twist Studio Shell in ' + name + ', with a round opening and contrasting spots'
  }));
  const twist = {
    id:'twist', name:'Twist', category:'Shells', pattern:'Spots', price:45, variants:twistVariants,
    colors:twistVariants.map(v => v.color), image:twistVariants[0].image,
    gallery:[...twistVariants.map(v => v.image), {
      image:'/assets/twist/twist-shell-only.webp', label:'Shell only · Mist Cocoa',
      alt:'An empty Mist Cocoa Twist Shell, showing the molded circular seat where the Button fits'
    }],
    description:'Our first Studio Shell for the round Button. Four soft corners turn around the screen.',
    story:'Twist began with a circle. We pulled its corners in different directions and let the spots curl over the edge. A second color picks out the little sugar at letters around the screen.',
    details:['Fits the Moon Silver Button', 'Six two-color editions', 'Button sold separately'], refs:[]
  };
  styles.set(twist.id, {price:twist.price, variants:twistVariants.map(v => v.name)});
  const screens = ['button', 'heart', 'star', 'monogram', 'photo', 'profile', 'pet'];
  const coreImage = 'assets/edition-stories/reverse.webp';
  const finishes = [
    { name: 'Moon Silver', color: '#bbc0c4', image: coreImage, alt: 'Reverse of the Moon Silver Button' },
    {
      name: 'Butter + Cherry', color: '#f3dc9e', accent: '#a32536', preview: true,
      image: 'assets/core-finishes/butter-cherry.webp?v=studio-2',
      alt: 'Studio rendering of the back of the Button in Butter + Cherry: a butter-yellow body and matching curved clasp with cherry-red lettering'
    },
    {
      name: 'Ice + Cocoa', color: '#a3c8da', accent: '#57382f', preview: true,
      image: 'assets/core-finishes/ice-cocoa.webp?v=studio-2',
      alt: 'Studio rendering of the back of the Button in Ice + Cocoa: an ice-blue body and matching curved clasp with cocoa-brown lettering'
    },
    {
      name: 'Lilac + Grape', color: '#c6abd5', accent: '#50325f', preview: true,
      image: 'assets/core-finishes/lilac-grape.webp?v=studio-2',
      alt: 'Studio rendering of the back of the Button in Lilac + Grape: a lilac body and matching curved clasp with grape-purple lettering'
    }
  ];
  const core = {
    id: 'button-moon-silver', name: 'Moon Silver Button', price: 129,
    category: 'Hardware', pattern: 'Moon Silver', colors: finishes.map(finish => finish.color), image: coreImage,
    variants: finishes,
    gallery: [coreImage, 'assets/edition-stories/screen.webp', 'assets/edition-intake/rim.webp', 'assets/edition-home/button-silver-portrait.webp'],
    description: 'A small round screen to wear and make your own. Put a picture on its face, then move the same Button from one Shell to another.',
    story: 'The face is yours to change. Put a picture on the screen, try a play, or explore the firmware with the open-source community.',
    details: ['One Moon Silver Button', 'Choose one Twist Studio Shell with your launch Button']
  };
  const launch = {
    ...core, id:'button-twist-launch', name:'Moon Silver Button + Twist', variants:twistVariants,
    details:['One Moon Silver Button', 'One Twist Studio Shell in your chosen color']
  };
  const holds = new Map([
    ['P33', 'Offbeat is part of the studio design archive.'],
    ['P34', 'Bullet Eye is part of the studio design archive.'],
    ['P11', 'This is a styling study. The single corsage and its product photograph are being selected.'],
    ['P14', 'The ribbon fan is in development. The studio is confirming the hanging hardware and drop length.'],
    ['P24', 'A headwear study. The studio is testing the mount and how the piece sits when the wearer turns.'],
    ['P25', 'A cap study. The studio is testing the screen attachment before releasing this piece.'],
    ['P26', 'A layered styling study. The studio is finalizing the individual belt, its length and frame colour.']
  ]);
  function variants(id) {
    if (id === core.id) return core.variants.filter(finish => !finish.preview).map(finish => finish.name);
    const style = styles.get(id === launch.id ? twist.id : id);
    return [...(style?.variants || [])];
  }
  const has = id => id === core.id || id === launch.id || styles.has(id);
  const holdNote = id => holds.get(id) || '';
  function itemType(id) {
    if (id === core.id) return DEVICE_BUNDLE;
    if (id === launch.id) return LAUNCH_BUNDLE;
    return styles.has(id) ? ACCESSORY : null;
  }
  function price(id, type) {
    const expected = itemType(id);
    if (!expected || type !== expected) return null;
    return id === core.id || id === launch.id ? core.price : styles.get(id).price;
  }
  const validSelection = (id, variant, bundle) => price(id, bundle) !== null && variants(id).includes(variant);
  let releases = [];
  function status(id, variant, bundle, rows = releases) {
    if (id === core.id && bundle === DEVICE_BUNDLE && core.variants.some(finish => finish.name === variant && finish.preview)) return 'preview';
    if (id === core.id || !validSelection(id, variant, bundle) || holds.has(id)) return 'study';
    const row = rows.find(item => item.productid === id && item.variant === variant && item.bundle === bundle);
    if (!row) return 'preorder';
    if (row.status === 'sold-out' || row.inventoryQuantity === 0) return 'sold-out';
    if (row.status === 'study') return 'study';
    if (row.status === 'preorder') return 'preorder';
    if (row.status && row.status !== 'available') return 'preorder';
    return row.currency === 'usd' && row.unitAmount === price(id, bundle) * 100 ? 'available' : 'preorder';
  }
  const setShells = [twist.id];
  function releaseScreens(id, variant, bundle, rows = releases) {
    const row = rows.find(entry => entry.productid === id && entry.variant === variant && entry.bundle === bundle);
    return row?.screens || null;
  }
  function saleLimit(id, variant, bundle, rows = releases) {
    const row = rows.find(item => item.productid === id && item.variant === variant && item.bundle === bundle);
    return Math.min(99, row?.orderLimit ?? row?.inventoryQuantity ?? 99);
  }
  function buttonSet(shellId, variant, quantity = 1, rows = releases) {
    if (!setShells.includes(shellId) || !validSelection(shellId, variant, ACCESSORY) ||
        !Number.isInteger(quantity) || quantity < 1 || quantity > 99) return null;
    const productid = launch.id;
    const bundle = LAUNCH_BUNDLE;
    const artwork = releaseScreens(productid, variant, bundle, rows) || ['button'];
    const screen = artwork.includes('button') ? 'button' : artwork[0];
    const release = status(productid, variant, bundle, rows);
    const limit = saleLimit(productid, variant, bundle, rows);
    const state = quantity > limit && ['available', 'preorder'].includes(release) ? 'limited' : release;
    const unitAmount = price(productid, bundle) * 100;
    const item = {productid, variant, bundle, screen, quantity, unitAmount, status:state};
    return {items:[item], status:state, subtotal:unitAmount * quantity};
  }
  function launchFinishInStock(id, variant, bundle) {
    if (!validSelection(id, variant, bundle)) return false;
    if (id === core.id) return variants(launch.id).some(color => status(launch.id, color, LAUNCH_BUNDLE) === 'available');
    return id === launch.id && status(id, variant, bundle) === 'available';
  }
  function reserveHref(item) {
    const id = item?.productid || item?.productId || item?.id;
    if (!has(id)) return '#/shop';
    if (id === core.id) return '#/product/' + core.id;

    const type = Object.hasOwn(item, 'bundle') ? item.bundle : itemType(id);
    const quantity = Number(item.quantity ?? 1);
    const screen = item.screen || 'button';
    if (status(id, item.variant, type) !== 'preorder' ||
        !Number.isInteger(quantity) || quantity < 1 || quantity > 99 ||
        (type === LAUNCH_BUNDLE && !screens.includes(screen))) {
      return '#/product/' + encodeURIComponent(id);
    }
    const query = new URLSearchParams({ product: id, variant: item.variant, quantity: String(quantity) });
    if (type === LAUNCH_BUNDLE) query.set('screen', screen);
    return '#/preorder?' + query.toString();
  }
  function setReleases(rows) {
    if (!Array.isArray(rows)) return;
    const changed = JSON.stringify(releases) !== JSON.stringify(rows);
    releases = rows;
    if (changed && typeof window !== 'undefined') window.dispatchEvent(new Event('sugar:releases'));
  }
  let inFlight;
  function loadReleases() {
    if (!inFlight) inFlight = fetch('/api/store/status', { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (data) setReleases(data.catalog); })
      .catch(() => {}).finally(() => { inFlight = undefined; });
    return inFlight;
  }
  if (typeof window !== 'undefined' && Array.isArray(window.BINEU_PRODUCTS) && !window.BINEU_PRODUCTS.some(p => p.id === twist.id)) {
    window.BINEU_PRODUCTS.push(twist);
  }
  const offers = { core, twist, launch, LAUNCH_BUNDLE, DEVICE_BUNDLE, ACCESSORY, setShells, buttonSet, saleLimit, releaseScreens, itemType, has, variants, screens, holdNote, price, validSelection, status, launchFinishInStock, reserveHref, setReleases, loadReleases };
  globalThis.SugarOffer = offers;
  if (typeof document !== 'undefined') {
    window.SugarOffer = offers;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadReleases, { once: true });
    else loadReleases();
    window.addEventListener('pageshow', event => { if (event.persisted) loadReleases(); });
  }
})();
