(function () {
  'use strict';
  const BAG_KEY = 'BINEU_BAG';
  const FAV_KEY = 'BINEU_FAVOURITES';
  const retiredPageIds = new Set(['PAGE01', 'PAGE02']);
  let removedPageSelection = false;
  const bindings = new WeakMap();
  const sessionStorageFallback = new Map();
  // Keep an unfinished configuration while visitors explore the Studio or a
  // different canvas. This is a per-visit draft, never an order.
  const productDrafts = new Map();
  const categories = ['All', 'Shells', 'Belts', 'Chokers', 'Necklaces', 'Corsages', 'Ties', 'Charms', 'Hair'];
  const dollars = value => new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', minimumFractionDigits:0, maximumFractionDigits:2}).format(value);
  const retiredSet = 'Button + accessory';
  const retiredPiecesKey = 'SUGAR_RESELECT_PIECES';
  const ACCESSORY = 'Accessory only';
  const offer = () => window.SugarOffer;
  const isCore = p => Boolean(p && p.id === offer()?.core?.id);
  const offerPrice = (id, bundle, variant) => offer()?.provider !== 'shopify' && offer()?.holdNote(id) ? null : offer()?.price(id, bundle, variant) ?? null;
  const itemPrice = item => offerPrice(item.productid, item.bundle, item.variant);
  const stateLabels = { available:'Available', preorder:'Preorder', 'sold-out':'Sold out', study:'Design study', preview:'Preview only', 'not-listed':'Not available for purchase', unavailable:'Shop temporarily unavailable', loading:'Checking availability' };
  const screenLooks = [
    { id: 'button', name: 'Button', label: 'Four-hole button' },
    { id: 'heart', name: 'Heart', label: 'Pixel heart' },
    { id: 'star', name: 'Star', label: 'Little star' },
    { id: 'monogram', name: 'Monogram', label: 's monogram' }
  ];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const all = () => Array.isArray(window.BINEU_PRODUCTS) ? window.BINEU_PRODUCTS : [];
  const get = id => (offer()?.core && String(id) === offer().core.id) ? offer().core : all().find(p => String(p.id) === String(id));
  const cat = value => String(value || '').replace(/^Digital\s+/i, '').replace(/^Button\s+/i, '').replace(/^Bag\s+/i, '').replace(/^Atelier\s+/i, '');
  const canonicalPattern = value => { const label=String(value||'').trim(); if (/^(polka[ -]?dots?|dots?)$/i.test(label)) return 'Dots'; if (/^stars?$/i.test(label)) return 'Stars'; return label; };
  const patternList = p => (Array.isArray(p.pattern) ? p.pattern : String(p.pattern || '').split('/')).map(canonicalPattern).filter(Boolean);
  const variants = p => (Array.isArray(p.variants) && p.variants.length ? p.variants : [{ name: 'Original', image: p.image, color: (p.colors || [])[0] || '#eab9cc' }]);
  const image = (src, alt, cls = '', lazy = true) => `<img class="${cls}" src="${esc(src || '')}" alt="${esc(alt)}" ${lazy ? 'loading="lazy"' : 'loading="eager"'} decoding="async">`;
  function read(key, fallback) { if (sessionStorageFallback.has(key)) return sessionStorageFallback.get(key); try { const value = JSON.parse(localStorage.getItem(key)); return value === null ? fallback : value; } catch (_) { return fallback; } }
  function write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); sessionStorageFallback.delete(key); return true; } catch (_) { sessionStorageFallback.set(key, value); return false; } }
  function retiredPicks() {
    const value = read(retiredPiecesKey, []);
    return Array.isArray(value) ? value.filter(id => typeof id === 'string' && get(id)) : [];
  }
  function migrationNote() {
    const picks = retiredPicks();
    if (!picks.length) return '';
    const links = [...new Set([offer().core.id, ...picks])].map(id => {
      const p = get(id);
      return `<a href="#/product/${encodeURIComponent(id)}">${esc(p.name)}</a>`;
    });
    return `<div class="bc-cart-notice" data-cart-notice role="status"><p>Your previous combined selection has been removed. You can choose each piece individually.</p><p>${links.join(' · ')}</p><button type="button" class="bc-remove" data-action="dismiss-cart-notice">Dismiss</button></div>`;
  }
  function bagStorageNote() {
    const message = removedPageSelection ? '<p class="bc-small-note" role="status">Unavailable PAGE items were removed from your selection.</p>' : '';
    const storage = sessionStorageFallback.has(BAG_KEY) ? '<p class="bc-small-note" role="status">Your browser could not save these changes between visits. Download your selection to keep a copy.</p>' : '';
    return migrationNote() + message + storage;
  }
  function bag() {
    const stored = read(BAG_KEY, []);
    if (!Array.isArray(stored)) return [];
    const retired = new Set(retiredPicks());
    const kept = stored.filter(item => {
      if (retiredPageIds.has(String(item?.productid))) {
        removedPageSelection = true;
        return false;
      }
      if (item?.bundle === retiredSet && offer()?.has(item.productid)) {
        retired.add(item.productid);
        return false;
      }
      return true;
    });
    if (kept.length !== stored.length) {
      if (retired.size) write(retiredPiecesKey, [...retired]);
      write(BAG_KEY, kept);
    }
    return kept.filter(x => x && typeof x.productid === 'string' && Number.isFinite(Number(x.quantity)) && Number(x.quantity) > 0)
      .map(x => ({productid:x.productid, variant:String(x.variant || ''), bundle:String(x.bundle || ''), screen:String(x.screen || 'button'), quantity:Math.min(99,Math.max(1,Math.floor(Number(x.quantity))))}));
  }
  function count(items = bag()) { return items.reduce((sum, item) => sum + Number(item.quantity || 0), 0); }
  function saveBag(items) { const persisted = write(BAG_KEY, items); window.dispatchEvent(new CustomEvent('bineu:bag', { detail: { count: count(items), items: items, persisted: persisted } })); return persisted; }
  function addBagItem(next) {
    const items = bag();
    const match = items.find(item => ['productid', 'variant', 'bundle', 'screen'].every(key => item[key] === next[key]));
    if (match) match.quantity = Math.min(99, match.quantity + next.quantity);
    else items.push(next);
    return saveBag(items);
  }
  function addButtonSet(item) {
    if (offer().provider !== 'shopify' || item.productid !== 'button-twist-launch' ||
        !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 5 ||
        release(item) !== 'available' || itemPrice(item) === null) {
      return { added: false, message: 'This set is not currently available to order.' };
    }
    return { added: true, persisted: addBagItem(item) };
  }
  function favourites() { const value = read(FAV_KEY, []); if (!Array.isArray(value)) return []; const kept = value.filter(id => !retiredPageIds.has(String(id))); if (kept.length !== value.length) write(FAV_KEY, kept); return kept; }
  function shopHref(changes, current) { const params = new URLSearchParams(current || ''); Object.entries(changes).forEach(([key, value]) => { if (!value || value === 'All' || value === 'Featured') params.delete(key); else params.set(key, value); }); return '#/shop' + (params.toString() ? '?' + params.toString() : ''); }
  function cleanQuery(query) { const q = String(query || ''); return q.includes('?') ? q.slice(q.indexOf('?') + 1) : q.replace(/^\?/, ''); }
  function screen(id, extra = '') { const glyph = id === 'heart' ? '♥' : id === 'star' ? '✦' : id === 'monogram' ? 's' : ''; return `<span class="bc-screen bc-screen-${esc(id)} ${extra}" aria-hidden="true">${id === 'button' ? '<i></i><i></i><i></i><i></i><em>×</em>' : glyph}</span>`; }
  function favoriteControl(p) {
    const saved = favourites().includes(String(p.id));
    return `<button type="button" class="bc-favourite ${saved ? 'is-saved' : ''}" data-action="favourite" data-id="${esc(p.id)}" aria-label="${saved ? 'Unsave' : 'Save'} ${esc(p.name)}" aria-pressed="${saved}">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path d="M5.3 5.3c2.3-1.7 5.2-1 6.7 1.4 1.6-2.4 4.5-3.1 6.7-1.4 2.9 2.2 2.5 5.6.2 8l-6.9 6.5-6.9-6.5c-2.4-2.4-2.7-5.8.2-8z"/></svg>
    </button>`;
  }
  function release(item) {
    const p = get(item.productid);
    return p ? offer().status(p.id, item.variant, item.bundle) : 'study';
  }
  function reserveLink(item) {
    const unitPrice = itemPrice(item);
    if (unitPrice === null || release(item) !== 'preorder') return '';
    return offer().reserveHref({...item, unitPrice, amount:unitPrice * item.quantity});
  }
  function cardStatus(p, bundle) {
    const states = [...new Set(variants(p).map(v => release({productid:p.id, variant:v.name, bundle})))];
    return states.length === 1 ? stateLabels[states[0]] : states.map(s => s === 'sold-out' ? 'Some editions sold out' : stateLabels[s]).join(' · ');
  }
  function swatchStyle(edition) {
    const color = esc(edition.color || '#aaa');
    return edition.accent ? `--swatch:${color};--swatch-pair:linear-gradient(135deg,${color} 63%,${esc(edition.accent)} 63%)` : `--swatch:${color}`;
  }
  function card(p) {
    const choices = variants(p);
    const colors = choices.slice(0, 5).filter(v => v.color);
    const href = '#/product/' + encodeURIComponent(p.id);
    const bundle = offer().itemType(p.id);
    const price = offerPrice(p.id, bundle);
    const status = cardStatus(p, bundle);
    const cardImage = p.image || choices[0].image;
    const cardAlt = choices.find(choice => choice.image === cardImage)?.alt || p.name;
    return `<article class="bc-card${cat(p.category) === 'Shells' ? ' bc-shell-card' : ''}" data-offer-id="${esc(p.id)}" data-offer-bundle="${esc(bundle)}">
      <div class="bc-card-photo"><a href="${href}" aria-label="View ${esc(p.name)}">${image(cardImage, cardAlt)}</a>${favoriteControl(p)}</div>
      <div class="bc-card-copy"><h2><a href="${href}">${esc(p.name)}</a></h2>
        <div class="bc-card-sub"><span>${esc(cat(p.category))}${choices.length > 1 ? ' · ' + choices.length + ' editions' : ''}</span>
        <span class="bc-card-swatches" aria-hidden="true">${colors.map(v => `<i style="${swatchStyle(v)}"></i>`).join('')}</span></div>
        ${price !== null ? `<p class="bc-card-offer"><strong>${dollars(price)}</strong> ${esc(bundle)}</p>` : ''}
        <p class="bc-card-release">${esc(status)}</p></div></article>`;
  }
  function rememberDraft(form) {
    if (!form || form.dataset.form !== 'product') return;
    const values = Object.fromEntries(new FormData(form));
    productDrafts.set(form.dataset.product, {
      variant:form.dataset.variant,
      screen:values.screen, quantity:values.quantity
    });
  }
  function syncHardwareFinish(container, finish) {
    const viewer = container.querySelector('[data-hardware-viewer]');
    if (!viewer) return;
    viewer.dataset.hardwareFinish = finish;
    viewer.dispatchEvent(new CustomEvent('hardware:finish', { detail: { finish } }));
  }
  function restoreDraft(container) {
    const form = container.querySelector('[data-form="product"]');
    if (!form) return;
    const draft = productDrafts.get(form.dataset.product);
    if (!draft && !form.dataset.requestedFinish) { updateOffer(form); return; }
    const choices = Array.from(form.querySelectorAll('[data-action="variant"]'));
    const variant = form.dataset.requestedFinish || draft.variant;
    const selected = choices.find(button => button.dataset.name === variant);
    if (selected) {
      form.dataset.variant = variant;
      form.querySelector('[data-variant-label]').textContent = variant;
      choices.forEach(button => {
        const active = button === selected;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      const photo = container.querySelector('.bc-main-image');
      if (photo) { photo.src = selected.dataset.image; photo.alt = selected.dataset.alt || (get(form.dataset.product)?.name || '') + ' in ' + variant; }
      syncHardwareFinish(container, variant);
      container.querySelectorAll('.bc-thumbnails button').forEach(button => { const active = button.dataset.image === selected.dataset.image; button.classList.toggle('is-active', active); button.setAttribute('aria-pressed', String(active)); });
    }
    form.querySelectorAll('input[name="screen"]').forEach(input => {
      if (input.value === draft?.screen) input.checked = true;
    });
    const quantity = form.querySelector('select[name="quantity"]');
    if (quantity && Array.from(quantity.options).some(option=>option.value===draft?.quantity)) quantity.value=draft.quantity;
    updateOffer(form);
  }
  function formItem(form) {
    const values = new FormData(form);
    return { productid:form.dataset.product, variant:form.dataset.variant, bundle:offer().itemType(form.dataset.product),
      quantity:Math.max(1, Math.min(99, Number(values.get('quantity')) || 1)), screen:values.get('screen') || 'button' };
  }
  function purchaseState(item) {
    const status = release(item), unit = itemPrice(item);
    return {
      status, unit,
      disabled:unit === null || !['available','preorder'].includes(status),
      button:status === 'preorder' ? 'Reserve this edition' : status === 'available' ? 'Add to bag' : stateLabels[status],
      note:status === 'not-listed' ? 'This piece is not currently available for purchase.' :
        status === 'unavailable' ? 'We could not check current prices and availability. Please refresh before purchasing.' :
        status === 'loading' ? 'Checking current prices and availability…' :
        status === 'preview' ? 'This is a visual preview. Details and pricing are not finalized, and this piece cannot be purchased.' :
        status === 'preorder' ? (isCore(get(item.productid)) ? 'Reserve your Button with the studio. No payment today.' : 'No payment today. Register for this edition.') :
        status === 'sold-out' ? 'This edition is sold out.' :
        status === 'study' ? (offer()?.holdNote(item.productid) || 'This design is held for further sampling.') : ''
    };
  }
  function updateOffer(form) {
    const item = formItem(form), state = purchaseState(item), {status, unit} = state;
    form.dataset.release = status;
    const total = form.querySelector('[data-offer-total]');
    total.textContent = unit === null ? 'Price pending' : dollars(unit * item.quantity);
    form.querySelector('[data-offer-status]').textContent = offer().launchFinishInStock(item.productid, item.variant, item.bundle) ? 'In stock' : stateLabels[status];
    form.querySelector('[data-offer-basis]').textContent = unit === null ? '' : item.quantity > 1 ? `${item.quantity} × ${dollars(unit)} USD` : 'USD';
    const note = form.querySelector('.bc-offer-note');
    const button = form.querySelector('.bc-add-button');
    button.disabled = state.disabled;
    button.textContent = state.button;
    note.textContent = state.note;
    form.querySelectorAll('[data-action="variant"]').forEach(choice => {
      const state = release({...item, variant:choice.dataset.name});
      const stock = offer().launchFinishInStock(item.productid, choice.dataset.name, item.bundle) ? 'In stock' : stateLabels[state];
      const visibleStock = choice.querySelector('[data-finish-status]');
      if (visibleStock) visibleStock.textContent = stock;
      const label = choice.dataset.name + ' · ' + stock;
      choice.setAttribute('aria-label', label);
      choice.title = label;
      choice.dataset.release = state;
    });
  }
  function floatingCard(p, index) {
    const asset = window.SugarShopAssets?.[p.id];
    return `<article class="sa-floating-piece${isCore(p) ? ' sa-hardware-piece' : ''}" data-shop-piece data-product-id="${esc(p.id)}" data-color="${esc(asset?.color || '#b7dcec')}">
      <a class="sa-piece-object" href="#/product/${encodeURIComponent(p.id)}" aria-label="Explore ${esc(p.name)}"><img src="${esc((p.shopifyId ? p.image : asset?.image) || p.image)}" alt="${esc(p.name)}" ${index < 6 ? 'loading="eager"' : 'loading="lazy"'} decoding="async" width="720" height="900"></a>
    </article>`;
  }
  function renderShop(queryString) {
    const params = new URLSearchParams(cleanQuery(queryString));
    const selectedCat = params.get('category') || 'All';
    const selectedPattern = canonicalPattern(params.get('pattern') || 'All');
    const search = params.get('q') || '';
    const sort = params.get('sort') || 'Featured';
    if (window.SugarWardrobe) {
      const matches = (value, target) => String(value).toLowerCase() === String(target).toLowerCase();
      const pieces = all().filter(piece => piece.id !== 'button-twist-launch');
      const products = pieces.filter(piece =>
        (selectedCat === 'All' || matches(cat(piece.category), selectedCat)) &&
        (selectedPattern === 'All' || patternList(piece).some(pattern => matches(pattern, selectedPattern))) &&
        (!search || [piece.name, piece.category, piece.description, ...variants(piece).map(variant => variant.name)]
          .join(' ').toLowerCase().includes(search.toLowerCase())));
      if (sort === 'A–Z' || sort === 'Z–A') {
        products.sort((left, right) => (sort === 'A–Z' ? 1 : -1) * left.name.localeCompare(right.name));
      } else {
        const featured = ['twist', 'P01', 'P13', 'P15', 'P26', 'P23', 'P05-ticket'];
        const rank = piece => featured.includes(piece.id) ? featured.indexOf(piece.id) : featured.length;
        products.sort((left, right) => rank(left) - rank(right));
      }
      return window.SugarWardrobe.archive({
        products, categories, selectedCat, selectedFamily: params.get('family') || 'All',
        patterns: [...new Set(pieces.flatMap(patternList))].sort(), selectedPattern, search, sort,
        edition: params.get('finish') || search,
        href: changes => shopHref({ view: 'archive', ...changes }, params),
      });
    }
    const collection = offer()?.core ? [offer().core, ...all().filter(p => p.id !== offer().core.id)] : all();
    let products = collection.filter(p => (selectedCat === 'All' || cat(p.category).toLowerCase() === selectedCat.toLowerCase()) && (selectedPattern === 'All' || patternList(p).some(s => String(s).toLowerCase() === selectedPattern.toLowerCase())) && (!search || [p.name,p.category,p.description,...variants(p).map(v=>v.name),...patternList(p)].join(' ').toLowerCase().includes(search.toLowerCase())));
    const featured=[offer()?.core?.id,'P33','P01','P34','P13','P15','P26','P23','P05-ticket'].filter(Boolean);
    products.sort((a,b)=>(featured.includes(a.id)?featured.indexOf(a.id):99)-(featured.includes(b.id)?featured.indexOf(b.id):99));
    return `<div class="bc-commerce bc-shop sa-floating-shop"><h1 class="sr-only" data-type-native>Shop the collection</h1>
      ${products.length ? `<section class="sa-floating-grid" aria-label="Explore the collection">${products.map(floatingCard).join('')}</section>` : '<section class="bc-empty"><h2>No matching styles.</h2><a class="bc-button" href="#/shop">Explore all styles</a></section>'}
      </div>`;
  }
  function renderSaved() {
    const pieces = favourites().map(get).filter(Boolean);
    return `<div class="bc-commerce bc-saved"><header class="bc-saved-heading"><h1>Saved pieces</h1><p>${pieces.length ? pieces.length + (pieces.length === 1 ? ' piece' : ' pieces') + ' saved in this browser.' : 'Use the heart on a piece to keep it here while you explore the wardrobe.'}</p><a class="bc-inline-link" href="#/shop">Shop the wardrobe </a></header>
      ${pieces.length ? `<section class="bc-grid" aria-label="Your saved pieces">${pieces.map(card).join('')}</section>` : ''}</div>`;
  }
  function renderDetails(details) {
    if (Array.isArray(details)) return `<ul>${details.map(d=>`<li>${esc(typeof d === 'string' ? d : d.name || d.value || '')}</li>`).join('')}</ul>`;
    if (details && typeof details === 'object') return `<dl>${Object.entries(details).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(Array.isArray(v)?v.join(', '):v)}</dd></div>`).join('')}</dl>`;
    return `<p>${esc(details || 'Designed around the Sugar At Button. Final materials, fit and product specifications will be confirmed before launch.')}</p>`;
  }
  const seriesSlugs = { Belts:'belts', Chokers:'chokers', Necklaces:'necklaces', Corsages:'corsages', Ties:'ties' };
  const styleNotes = {
    P01:'Let the long ribbons sit against a plain jacket or shirt. Pick up one small color from the center elsewhere in your outfit.',
    P13:'Try the pink circle over a white tee or a lace neckline. Leave a little space around the pendant so its simple outline stays visible.',
    P15:'An open neckline gives the blue circle and cocoa dots room to stand out. Keep the earrings small, or repeat the blue once.',
    P26:'Try one belt over straight-leg denim for a quieter look. For the layered version, keep the top simple and let the circles set the rhythm.',
    P23:'Try the blush tie with an oversized white shirt and washed denim. The pearl-like details bring enough texture to keep the rest of the neckline simple.',
    'P05-ticket':'Pair the printed tails with a solid dark layer so the ticket details stay readable. A small silver accent elsewhere can echo the star chain.',
    P18:'Mint and hot pink work as one bright interruption to a neutral outfit. Give the starburst a little clear space around it.',
    P21:'Choose a print that picks up one color you already wear. The rounded textile shape also works visually beside sharper stripes or a structured silhouette.',
    P03:'Use the silver loops to brighten a charcoal or navy layer. Keep nearby accessories compact so the ribbon shape stays the focal point.',
    'P05-denim':'Try this against a white tee, black knit or a different shade of denim. Let the raw edges and little music-note ribbons do the talking.',
    P02:'The pointed folds feel crisp against soft knitwear. Choose a quieter neckline and let the center supply the small hit of color.',
    P12:'Try the textile heart with a plain tank or a soft shirt. A single long cord keeps the layered fabric easy to see.',
    P06:'A simple shirt gives the bow and lace room to show their detail. Repeat one of the ribbon colors in a small accessory.',
    P22:'Lilac is an easy contrast to dark denim or chocolate brown. The yellow loop gives you a second, smaller color to play with.',
    P04:'Let the leopard print interrupt an otherwise simple palette. Olive, black or cream can make the layered ribbon feel deliberate.',
    'P05-collage':'Use the warm yellow and rust as your starting palette. A plain background lets the mixed ribbons read as one composition.',
    P07:'Try the lace detail against a clean, dark layer. The contrast makes the small floral shapes easier to notice.',
    P08:'Sky blue and cream work well with faded denim. Leave the shell-like shape and small drops visible against a simple background.',
    P09:'Echo the checkerboard with one clean line elsewhere in your outfit. Keep other prints small so the heart-shaped border stays clear.',
    P10:'The square textile outline brings a graphic note to a soft outfit. Try a single contrasting layer behind the circular center.',
    P11:'Start with one bright rosette against a dark top. If you layer several, repeat a color from one face in the next.',
    P14:'Try the silver-and-black pendant at the neckline of a plain crewneck.',
    P16:'Scarlet pops against navy; electric blue stands out against cream. Let the radiating heart be the boldest shape in the look.',
    P17:'The black-and-crimson star gives pale denim a sharper edge. Keep surrounding shapes simple to show the four-point outline.',
    P19:'Cream crochet adds texture to a smooth, solid-color look. Pair it with a darker background to bring out the floral outline.',
    P20:'Balance the ornate frame with a simple silhouette. Blush and cream can soften a dark jacket or a deep brown palette.',
    P24:'Let the blue star and mint orbit sit beside a simple hairstyle. One repeated color in the outfit is enough to connect the look.',
    P25:'Try the lilac cap with a dark tee or a pale monochrome outfit. Give the wing-like side shapes space to be part of the silhouette.',
    P27:'Use the deep blue as the anchor and let pink be the accent. A plain backdrop brings out the small embroidered-looking details.',
    P28:'Orange can be the only bright note in an otherwise quiet look. Echo a small stitch color if you want a second point of connection.',
    P29:'Pale blue and violet are especially clear against a darker background. Keep nearby patterns gentle so the leaf-like shape reads at a glance.',
    P30:'Try violet with charcoal, cream or a faded blue. The creature-like outline brings a playful detail to a simple outfit.',
    P31:'Keep the background plain enough to see the scrolling pattern. Pick up the green accent in one small detail elsewhere.',
    P32:'Green and pink bring a light note to a denim or neutral palette. Let the curved outline contrast with the straighter lines of your outfit.',
    P33:'Try Graphite Acid against washed grey denim. The shell almost disappears into the cloth until the little yellow spots catch your eye.',
    P34:'Set the silver shape against a black knit to trace every point. Against grey, the pink face on the screen comes forward.'
  };
  const pairingPools = {
    Shells:['P33','P34','P21','P22','P10','P28','P04','P03'],
    Corsages:['P14','P22','P24','P16','P21','P12','P25','P17'],
    Necklaces:['P05-denim','P21','P24','P04','P16','P08','P25','P05-ticket'],
    Chokers:['P08','P16','P25','P05-ticket','P19','P24','P03','P22'],
    Belts:['P12','P17','P07','P24','P15','P28','P14','P08'],
    Ties:['P05-denim','P22','P24','P14','P08','P17','P12','P25'],
    Charms:['P12','P02','P24','P15','P05-denim','P14','P25','P09'],
    Hair:['P08','P14','P16','P15','P05-ticket','P22','P12','P03']
  };
  function recommendations(p) {
    const pool=pairingPools[cat(p.category)] || pairingPools.Charms;
    const offset=[...String(p.id)].reduce((n,c)=>n+c.charCodeAt(0),0)%pool.length;
    const candidates=[...pool.slice(offset),...pool.slice(0,offset)].map(get).filter(Boolean);
    const seenImages=new Set([p.image,...variants(p).map(v=>v.image)]);
    const used=new Set([String(p.id)]), byCategory={}, result=[];
    for (const next of [...candidates,...all()]) {
      const category=cat(next.category);
      if(used.has(String(next.id)) || seenImages.has(next.image) || (byCategory[category]||0)>=2)continue;
      result.push(next);used.add(String(next.id));seenImages.add(next.image);byCategory[category]=(byCategory[category]||0)+1;
      if(result.length===4)break;
    }
    return result;
  }
  function renderProduct(id, queryString = '') {
    let decodedId;try { decodedId=decodeURIComponent(String(id || '')); } catch (_) { decodedId=''; } const p = get(decodedId);
    if (!p) return `<section class="bc-commerce bc-empty"><h1>Let’s find your style.</h1><p>This design isn’t in the current edit.</p><a class="bc-button" href="#/shop">Explore the collection</a></section>`;
    const core = isCore(p), choices = variants(p), first = choices[0];
    const requested = new URLSearchParams(queryString).get('finish');
    const requestedFinish = choices.find(edition => edition.name === requested)?.name;
    const initial = purchaseState({productid:p.id, variant:first.name, bundle:offer().itemType(p.id), quantity:1});
    const views = Array.isArray(p.gallery) ? p.gallery : [];
    const extraViews = new Map(views.filter(view => view && typeof view === 'object').map(view => [view.image, view]));
    const gallery = [...new Set([p.image, ...views.map(view => typeof view === 'string' ? view : view.image), ...(core ? [] : choices.map(v => v.image))].filter(Boolean))];
    const more = core ? ['P10','P21','P15','P01'].map(get).filter(Boolean) : recommendations(p), seriesSlug=seriesSlugs[cat(p.category)];
    const studies = {P10:'textile',P15:'choker',P26:'belt'};
    if (studies[p.id]) {
      gallery.push('assets/edition-shop/' + studies[p.id] + '-construction.webp', 'assets/edition-shop/' + studies[p.id] + '-styled.webp');
    }
    const editionFor = src => choices.find(edition => edition.image === src);
    const altFor = (src, i) => editionFor(src)?.alt || extraViews.get(src)?.alt || p.name + ', ' + viewLabel(src, i);
    function viewLabel(src, i) {
      if (core) {
        if (src.includes('reverse')) return 'Reverse view';
        if (src.includes('screen')) return 'Front glass';
        if (src.includes('rim')) return 'Side control';
        if (src.includes('button-silver')) return 'Silver beetle campaign';
      }
      return editionFor(src)?.name || extraViews.get(src)?.label || (src.includes('-construction') ? 'Construction detail' : src.includes('-styled') ? 'Worn on the body' : 'Styling study ' + (i + 1));
    }
    return `<div class="bc-commerce bc-product-page${core ? ' bc-core-product' : ''}${cat(p.category) === 'Shells' ? ' bc-shell-product' : ''}">
      <nav class="bc-breadcrumb" aria-label="Breadcrumb"><a href="#/shop">Wardrobe</a><span>/</span><a href="${core ? '#/button' : shopHref({category:cat(p.category)})}">${esc(cat(p.category))}</a><span>/</span><span>${esc(p.name)}</span></nav>
      <section class="bc-pdp">
        <div class="bc-gallery"><div class="bc-main-photo${core ? ' bc-hardware-photo' : ''}">${core ? `<div class="hardware-viewer hardware-product-viewer" data-hardware-viewer data-hardware-finish="${esc(requestedFinish || first.name)}" data-viewer-state="loading" data-view="back"><div class="hardware-canvas" data-hardware-canvas>${image(first.image || p.image, first.alt || p.name + ' in ' + first.name, 'bc-main-image hardware-fallback', false)}</div></div>` : image(first.image || p.image, first.alt || p.name + ' in ' + first.name, 'bc-main-image', false)}${favoriteControl(p)}</div>
          ${!core && gallery.length > 1 ? `<div class="bc-thumbnails" aria-label="Product views">${gallery.map((src,i)=>`<button type="button" class="${i===0?'is-active':''}" data-action="thumbnail" data-name="${esc(editionFor(src)?.name || '')}" data-image="${esc(src)}" data-alt="${esc(altFor(src, i))}" aria-label="View ${esc(viewLabel(src,i))}" aria-pressed="${i===0}">${image(src,'')}</button>`).join('')}</div>` : ''}
        </div>
        <div class="bc-product-info"><p class="bc-kicker">${esc(cat(p.category))}</p><h1>${esc(p.name)}</h1><p class="bc-description">${esc(p.description)}</p>${!core && p.story && p.story !== p.description ? `<p class="bc-product-story">${esc(p.story)}</p>` : ''}
          <form class="bc-product-form" data-form="product" data-product="${esc(p.id)}" data-variant="${esc(first.name)}"${requestedFinish ? ' data-requested-finish="' + esc(requestedFinish) + '"' : ''}>
            <fieldset class="bc-variant-field"><legend>${core ? 'Finish' : cat(p.category) === 'Shells' ? 'Color' : 'Edition'} <span data-variant-label>${esc(first.name)}</span></legend>
              <div class="bc-variant-options">${choices.map((v,i)=>`<button type="button" class="bc-variant-option ${i===0?'is-active':''}" style="${swatchStyle(v)}" data-action="variant" data-name="${esc(v.name)}" data-image="${esc(v.image||p.image)}" data-alt="${esc(v.alt || p.name + ' in ' + v.name)}" aria-label="${esc(v.name)}" title="${esc(v.name)}" aria-pressed="${i===0}"><span></span>${core ? `<strong>${esc(v.name)}</strong><small data-finish-status>${v.preview ? 'Future finish' : 'First release'}</small>` : ''}</button>`).join('')}</div>
            </fieldset>
            ${core ? '' : `<p class="bc-piece-includes">Accessory only. <a href="${esc(window.SugarCoreProduct.href)}">The Button</a> is sold separately.</p>`}
            <div class="bc-offer-readout" aria-live="polite" aria-atomic="true"><span data-offer-status>${esc(stateLabels[initial.status])}</span><span><strong data-offer-total>${initial.unit === null ? 'Price pending' : dollars(initial.unit)}</strong> <small data-offer-basis>${initial.unit === null ? '' : 'USD'}</small></span></div>
            <div class="bc-add-row"><label class="bc-quantity-label">Qty <select name="quantity">${[1,2,3,4,5].map(n=>`<option>${n}</option>`).join('')}</select></label><button class="bc-button bc-add-button" type="submit" ${initial.disabled ? 'disabled' : ''}>${esc(initial.button)}</button></div>
            <p class="bc-offer-note bc-small-note" aria-live="polite">${esc(initial.note)}</p>
            <div class="bc-inline-status" role="status" aria-live="polite"></div>
          </form>
          <div class="bc-product-stories">
            ${core && window.SugarCoreProduct ? window.SugarCoreProduct.renderDetails(p) : `
            <details open><summary>Design details</summary>${renderDetails(p.details)}</details>
            <details><summary>Fit &amp; wearing</summary><p>${esc(styleNotes[p.id] || p.description)}</p>${seriesSlug ? `<a class="bc-inline-link" href="#/collection/${seriesSlug}">See the ${esc(cat(p.category).toLowerCase())} edit</a>` : ''}</details>
            <a class="bc-inline-link bc-reference-link" href="#/button">Explore the Button hardware</a>`}
          </div>
        </div>
      </section>
      <section class="bc-related"><div class="bc-section-heading"><h2>${core ? 'Choose a cover' : 'Worn together'}</h2><a class="bc-inline-link" href="#/shop">All styles</a></div><div class="bc-grid">${more.map(card).join('')}</div></section></div>`;
  }
  function renderBagItem(item, index) {
    const p = get(item.productid), name = p?.name || item.productid;
    const variant = p && variants(p).find(v => v.name === item.variant);
    const src = variant?.image || p?.image;
    const href = '#/product/' + encodeURIComponent(item.productid), reserve = reserveLink(item);
    const unit = itemPrice(item), status = release(item);
    const look = screenLooks.find(s => s.id === item.screen) || screenLooks[0];
    return `<article class="bc-bag-item">
      <a class="bc-bag-image" aria-label="View ${esc(name)}" href="${href}">${src ? image(src,name) : ''}</a>
      <div class="bc-bag-item-copy"><p class="bc-kicker">${esc(p ? cat(p.category) : 'Saved selection')}</p><h2><a href="${href}">${esc(name)}</a></h2>
        <p>${esc(item.variant)} · ${esc(item.bundle)}</p><p class="bc-bag-release">${esc(stateLabels[status])}</p>
        ${unit !== null ? `<p class="bc-line-price">${dollars(unit * item.quantity)} <small>${dollars(unit)} each</small></p>` : '<p class="bc-small-note">Price pending</p>'}
        ${item.bundle === ACCESSORY ? '' : `<p class="bc-screen-summary">${screen(look.id)}<span>${esc(look.label)}</span></p>`}
        ${reserve ? `<a class="bc-inline-link bc-bag-reserve" href="${esc(reserve)}">Reserve this edition</a>` : ''}
        <div class="bc-bag-item-actions"><div class="bc-stepper" aria-label="Quantity"><button type="button" data-action="quantity" data-index="${index}" data-delta="-1" aria-label="Decrease ${esc(name)} quantity">−</button><span>${item.quantity}</span><button type="button" data-action="quantity" data-index="${index}" data-delta="1" aria-label="Increase ${esc(name)} quantity" ${item.quantity === 99 ? 'disabled' : ''}>+</button></div><button type="button" class="bc-remove" data-action="remove" data-index="${index}">Remove</button></div>
      </div></article>`;
  }
  function renderBag() {
    const items = bag();
    const priced = items.filter(item => itemPrice(item) !== null);
    const total = priced.reduce((sum, item) => sum + itemPrice(item) * item.quantity, 0);
    const ready = items.filter(item => release(item) === 'available' && itemPrice(item) !== null);
    if (!items.length) return `<section class="bc-commerce bc-empty bc-empty-bag"><p class="bc-kicker">Wardrobe</p><h1>Your bag</h1><p>Keep a Button and its accessories together here.</p>${bagStorageNote()}<a class="bc-button" href="#/shop">Explore the wardrobe</a></section>`;
    return `<div class="bc-commerce bc-bag-page"><div class="bc-bag-heading"><div><p class="bc-kicker">Wardrobe</p><h1>Your bag</h1></div><a href="#/shop">Keep exploring</a></div>
      <div class="bc-bag-layout"><section class="bc-bag-items" aria-label="Bag items">${items.map(renderBagItem).join('')}</section>
      <aside class="bc-bag-summary"><h2>Your selection</h2>${bagStorageNote()}<p>${count(items)} ${count(items) === 1 ? 'piece' : 'pieces'}.</p>
        ${priced.length ? `<div class="bc-estimate"><span>Selection subtotal</span><strong>${dollars(total)}</strong></div><p class="bc-small-note">USD. Shipping and any applicable tax are calculated separately.${priced.length < items.length ? ' Pieces with pending prices are excluded.' : ''}</p>` : ''}
        ${ready.length === items.length ? '<a class="bc-button ba-bag-checkout" href="#/checkout">Review checkout</a>' :
          `<p class="bc-checkout-note">${ready.length ? 'Remove the pieces marked preorder, sold out or design study to check out with the available pieces.' : 'Checkout opens for pieces marked available.'}</p>`}
        <button type="button" class="bc-button ba-bag-save" data-action="download-selection">Download selection</button><div class="bc-inline-status" role="status" aria-live="polite"></div>
      </aside></div></div>`;
  }
  function downloadSelection() {
    const items = bag();
    const payload = {brand:'sugarAT', type:'Product selection', savedAt:new Date().toISOString(), currency:'USD', items:items.map(item => {
      const unit = itemPrice(item);
      return {productId:item.productid, name:get(item.productid)?.name || item.productid, variant:item.variant, itemType:item.bundle,
        ...(item.bundle === ACCESSORY ? {} : {screenLook:item.screen}), quantity:item.quantity, availability:release(item), unitPriceUSD:unit, lineTotalUSD:unit === null ? null : unit * item.quantity};
    })};
    const blob = new Blob([JSON.stringify(payload,null,2)], { type:'application/json' });
    const url=URL.createObjectURL(blob), link=document.createElement('a'); link.href=url; link.download='My-sugarAT-selection.json'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function init(container) {
    if (!container) return;
    if (bindings.has(container)) bindings.get(container).abort();
    const controller = new AbortController(); bindings.set(container,controller);
    const opts = { signal:controller.signal };
    restoreDraft(container);
    window.addEventListener('sugar:releases', () => {
      const productForm = container.querySelector('[data-form="product"]');
      if (offer().provider === 'shopify' && productForm) {
        rememberDraft(productForm);
        const id = productForm.dataset.product;
        container.innerHTML = renderProduct(id, location.hash.split('?')[1] || '');
        init(container);
        window.BineuTypography?.refresh(container);
        return;
      }
      if (container.querySelector('.bc-bag-page')) {
        container.innerHTML = renderBag();
        window.BineuTypography?.refresh(container);
        return;
      }
      const form = container.querySelector('[data-form="product"]');
      if (form) updateOffer(form);
      container.querySelectorAll('[data-offer-id]').forEach(card => {
        const p = get(card.dataset.offerId);
        if (p) card.querySelector('.bc-card-release').textContent = cardStatus(p, card.dataset.offerBundle);
      });
    }, opts);
    container.addEventListener('click',event=>{
      const button=event.target.closest('[data-action]'); if(!button || !container.contains(button)) return;
      const action=button.dataset.action;
      if(action==='favourite'){
        const id = button.dataset.id;
        const current = favourites();
        const saved = !current.includes(id);
        const persisted = write(FAV_KEY, saved ? [...current,id] : current.filter(x => x !== id));
        if (container.querySelector('.bc-saved') && !saved) {
          container.innerHTML = renderSaved();
          const next = container.querySelector('[data-action="favourite"]') || container.querySelector('.bc-inline-link');
          next?.focus({preventScroll:true});
        } else {
          button.classList.toggle('is-saved', saved);
          button.setAttribute('aria-pressed', String(saved));
          button.setAttribute('aria-label', (saved ? 'Unsave ' : 'Save ') + (get(id)?.name || 'piece'));
        }
        if (!persisted) {
          const parent = button.closest('.bc-card')?.querySelector('.bc-card-copy') || container.querySelector('.bc-product-info, .bc-saved-heading');
          if (parent && !parent.querySelector('[data-storage-status]')) {
            const note = document.createElement('p');
            note.className = 'bc-small-note'; note.dataset.storageStatus = ''; note.setAttribute('role','status');
            note.textContent = 'Browser storage is unavailable. This change is kept for this visit.';
            parent.appendChild(note);
          }
        }
      }
      if(action==='thumbnail' || action==='variant'){
        const main = container.querySelector('.bc-main-image'), form = container.querySelector('[data-form="product"]');
        if (main) {
          main.src = button.dataset.image;
          main.alt = button.dataset.alt || (get(form.dataset.product)?.name + ' in ' + button.dataset.name);
        }
        container.querySelectorAll('.bc-thumbnails button').forEach(b => {
          const active = b.dataset.image === button.dataset.image;
          b.classList.toggle('is-active',active); b.setAttribute('aria-pressed',String(active));
        });
        if (form && button.dataset.name) {
          form.dataset.variant = button.dataset.name;
          syncHardwareFinish(container, button.dataset.name);
          if (form.dataset.product === offer().core.id) {
            const [route, query] = location.hash.split('?');
            const params = new URLSearchParams(query);
            params.set('finish', button.dataset.name);
            history.replaceState(history.state, '', route + '?' + params.toString());
            form.dataset.requestedFinish = button.dataset.name;
          }
          form.querySelector('[data-variant-label]').textContent = button.dataset.name;
          form.querySelectorAll('.bc-variant-option').forEach(choice => {
            const active = choice.dataset.name === button.dataset.name;
            choice.classList.toggle('is-active', active); choice.setAttribute('aria-pressed', String(active));
          });
          updateOffer(form); rememberDraft(form);
          form.querySelector('.bc-inline-status').textContent = '';
        }
      }
      if(action==='quantity' || action==='remove'){
        const items=bag(),index=Number(button.dataset.index);if(!items[index])return;if(action==='remove')items.splice(index,1);else{items[index].quantity=Math.min(99,Number(items[index].quantity)+Number(button.dataset.delta));if(items[index].quantity<=0)items.splice(index,1);}saveBag(items);container.innerHTML=renderBag();init(container);const next=container.querySelector(`[data-action="${action==='remove'?'remove':'quantity'}"][data-index="${Math.min(index,items.length-1)}"]${action==='quantity'?'[data-delta="'+button.dataset.delta+'"]':''}`)||container.querySelector('.bc-empty-bag a');next?.focus({preventScroll:true});window.BineuTypography?.refresh(container);
      }
      if(action==='dismiss-cart-notice'){
        write(retiredPiecesKey, []);
        const fallback = container.querySelector('.bc-bag-summary a, .bc-empty-bag .bc-button') || container;
        button.closest('[data-cart-notice]')?.remove();
        if (fallback.isConnected) fallback.focus({preventScroll:true});
        else container.focus({preventScroll:true});
      }
      if(action==='download-selection'){
        downloadSelection();const status=container.querySelector('.bc-bag-summary .bc-inline-status');if(status)status.textContent='Your selection file is ready.';
      }
    },opts);
    container.addEventListener('submit',event=>{
      const form=event.target;if(!(form instanceof HTMLFormElement))return;
      if(form.dataset.form==='shop-filters'){
        event.preventDefault();
        const values = Object.fromEntries(new FormData(form));
        location.hash = shopHref(window.SugarWardrobe ? { view: 'archive', ...values } : values);
      }
      if(form.dataset.form==='product'){
        event.preventDefault();
        rememberDraft(form);
        const next = formItem(form), state = purchaseState(next);
        updateOffer(form);
        if (state.disabled) return;
        const reservation = reserveLink(next);
        if (reservation) { location.hash = reservation; return; }
        if (state.status !== 'available') return;
        const persisted = addBagItem(next);
        form.querySelector('.bc-inline-status').innerHTML = (persisted ? 'Added to your bag. ' : 'Saved to this bag for this visit only. ') + '<a href="#/bag">View bag</a>';

      }
    },opts);
    container.addEventListener('change',event=>{
      if(event.target.matches('[data-auto-filter]'))event.target.closest('form').requestSubmit();
      const productForm=event.target.closest('[data-form="product"]');
      if(productForm){
        updateOffer(productForm);
        productForm.querySelector('.bc-inline-status').textContent = '';
        rememberDraft(productForm);
      }
    },opts);
  }
  function hasRemovedOrder(id) { const ids=read('BINEU_REMOVED_PURCHASES',[]);return Array.isArray(ids)&&ids.includes(String(id)); }
  function removePurchasedItems(purchased, orderId) {
    if (!orderId || hasRemovedOrder(orderId)) return;
    const items=bag();
    purchased.forEach(paid=>{let remaining=Math.max(0,Math.floor(Number(paid.quantity)||0));for(const item of items){if(remaining<=0)break;if(['productid','variant','bundle','screen'].every(key=>String(item[key]||'')===String(paid[key]||''))){const remove=Math.min(remaining,item.quantity);item.quantity-=remove;remaining-=remove;}}});
    saveBag(items.filter(item=>item.quantity>0));
    const removed=read('BINEU_REMOVED_PURCHASES',[]);write('BINEU_REMOVED_PURCHASES',[...(Array.isArray(removed)?removed:[]),String(orderId)].slice(-100));
  }
  window.BineuCommerce = { addButtonSet, renderShop, renderProduct, renderSaved, renderBag, init, getMigrationNote:migrationNote, getBagCount: () => count(bag()), getBagItems: () => bag(), getCheckoutItems: () => bag().filter(item => release(item) === 'available' && itemPrice(item) !== null), removePurchasedItems, hasRemovedOrder };
})();
