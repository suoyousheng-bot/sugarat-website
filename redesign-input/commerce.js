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
  const dollars = value => '$' + Number(value).toLocaleString('en-US', {maximumFractionDigits:0});
  const retiredSet = 'Button + accessory';
  const retiredPiecesKey = 'SUGAR_RESELECT_PIECES';
  const ACCESSORY = 'Accessory only';
  const offer = () => window.SugarOffer;
  const isCore = p => Boolean(p && p.id === offer()?.core?.id);
  const offerPrice = (id, bundle) => offer()?.holdNote(id) ? null : offer()?.price(id, bundle) ?? null;
  const itemPrice = item => offerPrice(item.productid, item.bundle);
  const stateLabels = { available:'Available', preorder:'Preorder', 'sold-out':'Sold out', study:'Design study', preview:'Future finish' };
  const screenLooks = [
    { id: 'button', name: 'Button', label: 'Four-hole button' },
    { id: 'heart', name: 'Heart', label: 'Pixel heart' },
    { id: 'star', name: 'Star', label: 'Little star' },
    { id: 'monogram', name: 'Monogram', label: 's monogram' },
    { id: 'photo', name: 'Photo', label: 'Photo' },
    { id: 'profile', name: 'Profile', label: 'Profile' },
    { id: 'pet', name: 'Pet', label: 'Pet' }
  ];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const all = () => Array.isArray(window.BINEU_PRODUCTS) ? window.BINEU_PRODUCTS : [];
  const get = id => [offer()?.core, offer()?.launch, ...all()].find(p => p && p.id === id);
  const archivedShell = id => id === 'P33' || id === 'P34';
  const launchHref = finish => '#/shop?' + new URLSearchParams(finish ? {set:'twist', finish} : {set:'twist'});
  const isKit = item => Boolean(offer()?.launch && item.productid === offer().launch.id);
  const customCorsage = '/digital-corsage/?edition=bespoke#customize';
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
    const links = picks.filter(id => id !== offer().core.id).map(id => {
      const p = get(id);
      return `<a href="#/product/${encodeURIComponent(id)}">${esc(p.name)}</a>`;
    });
    return `<div class="bc-cart-notice" data-cart-notice role="status"><p>Your bag contained an earlier offer. We removed that selection so you can review the current price and choose your color.</p><p><a href="${launchHref()}">Choose a Button with an included Twist</a>${links.length ? ' · ' + links.join(' · ') : ''}</p><button type="button" class="bc-remove" data-action="dismiss-cart-notice">Dismiss</button></div>`;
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
      if (item && (item.productid === offer()?.core.id || archivedShell(item.productid) ||
          (item.bundle === retiredSet && offer()?.has(item.productid)))) {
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
  function addButtonSet(shellId, variant, quantity) {
    const pair = offer().buttonSet(shellId, variant, quantity);
    if (!pair || pair.status !== 'available') return {added:false, message:'Availability changed. Please review this set.'};
    const items = bag();
    for (const {productid, variant, bundle, screen, quantity} of pair.items) {
      const sameEdition = items.filter(row => row.productid === productid && row.variant === variant && row.bundle === bundle);
      const total = sameEdition.reduce((sum, row) => sum + row.quantity, quantity);
      if (total > offer().saleLimit(productid,variant,bundle)) return {added:false, message:'Your bag already contains this edition. Reduce its quantity to fit the available stock.'};
      const existing = sameEdition.find(row => row.screen === screen);
      if (existing) existing.quantity += quantity;
      else items.push({productid, variant, bundle, screen, quantity});
    }
    return {added:true, persisted:saveBag(items)};
  }
  function count(items = bag()) { return items.reduce((sum, item) => sum + Number(item.quantity || 0), 0); }
  function saveBag(items) { const persisted = write(BAG_KEY, items); window.dispatchEvent(new CustomEvent('bineu:bag', { detail: { count: count(items), items: items, persisted: persisted } })); return persisted; }
  function favourites() { const value = read(FAV_KEY, []); if (!Array.isArray(value)) return []; const kept = value.filter(id => !retiredPageIds.has(String(id))); if (kept.length !== value.length) write(FAV_KEY, kept); return kept; }
  function shopHref(changes, current) { const params = new URLSearchParams(current || ''); params.set('view','archive'); Object.entries(changes).forEach(([key, value]) => { if (!value || value === 'All' || value === 'Featured') params.delete(key); else params.set(key, value); }); return '#/shop' + (params.toString() ? '?' + params.toString() : ''); }
  function cleanQuery(query) { const q = String(query || ''); return q.includes('?') ? q.slice(q.indexOf('?') + 1) : q.replace(/^\?/, ''); }
  function screen(id, extra = '') { if (['pet','photo','profile'].includes(id)) return ''; const glyph = id === 'heart' ? '♥' : id === 'star' ? '✦' : id === 'monogram' ? 's' : ''; return `<span class="bc-screen bc-screen-${esc(id)} ${extra}" aria-hidden="true">${id === 'button' ? '<i></i><i></i><i></i><i></i><em>×</em>' : glyph}</span>`; }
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
    if (unitPrice === null || release(item) !== 'preorder' || bagEditionIssue(item, [item])) return '';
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
    const core = isCore(p);
    const bundle = core ? offer().LAUNCH_BUNDLE : offer().itemType(p.id);
    const price = offerPrice(core ? offer().launch.id : p.id, bundle);
    const status = cardStatus(core ? offer().launch : p, bundle);
    const cardImage = p.image || choices[0].image;
    const cardAlt = choices.find(choice => choice.image === cardImage)?.alt || p.name;
    return `<article class="bc-card${cat(p.category) === 'Shells' ? ' bc-shell-card' : ''}" data-offer-id="${esc(core ? offer().launch.id : p.id)}" data-offer-bundle="${esc(bundle)}">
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
      screen:values.screen, quantity:values.quantity, twist:values.twist
    });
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
      container.querySelectorAll('.bc-thumbnails button').forEach(button => { const active = button.dataset.image === selected.dataset.image; button.classList.toggle('is-active', active); button.setAttribute('aria-pressed', String(active)); });
    }
    form.querySelectorAll('input[name="screen"]').forEach(input => {
      if (input.value === draft?.screen) input.checked = true;
    });
    const quantity = form.querySelector('select[name="quantity"]');
    if (quantity && Array.from(quantity.options).some(option=>option.value===draft?.quantity)) quantity.value=draft.quantity;
    updateOffer(form);
  }
  function selectionFor(id, variant, gift) {
    const offers = offer();
    if (id === offers.core.id && variant === offers.core.variants[0].name) {
      return {productid:offers.launch.id, variant:gift || offers.launch.variants[0].name, bundle:offers.LAUNCH_BUNDLE};
    }
    return {productid:id, variant, bundle:offers.itemType(id)};
  }
  function availableArtwork(item) {
    return offer().releaseScreens(item.productid, item.variant, item.bundle) || ['button', 'heart', 'star', 'monogram'];
  }

  function syncArtwork(form) {
    const options = Array.from(form.querySelectorAll('input[name="screen"]'));
    if (!options.length) return;
    const allowed = availableArtwork(selectionFor(form.dataset.product, form.dataset.variant, form.querySelector('[name="twist"]')?.value));
    for (const input of options) {
      input.disabled = !allowed.includes(input.value);
      input.closest('label').hidden = input.disabled;
    }
    if (!options.some(input => input.checked && !input.disabled)) {
      const first = options.find(input => !input.disabled);
      if (first) first.checked = true;
    }
  }

  function editionQuantity(items, selection) {
    return items.reduce((sum, item) => item.productid === selection.productid &&
      item.variant === selection.variant && item.bundle === selection.bundle ? sum + item.quantity : sum, 0);
  }

  function bagEditionIssue(item, items) {
    const status = release(item);
    if (status !== 'available' && status !== 'preorder') return '';
    const limit = offer().saleLimit(item.productid, item.variant, item.bundle);
    if (status === 'preorder' && item.quantity > limit) return 'Reduce this request to ' + limit + ' or fewer.';
    if (status === 'available' && editionQuantity(items, item) > limit) return 'Reduce this edition to ' + limit + ' across your bag.';
    const art = offer().releaseScreens(item.productid, item.variant, item.bundle);
    if (art && !art.includes(item.screen)) return 'Remove this selection and choose a current option on the product page.';
    return '';
  }

  function formItem(form) {
    const values = new FormData(form);
    const selection = selectionFor(form.dataset.product, form.dataset.variant, values.get('twist'));
    return {...selection, quantity:Math.max(1, Math.min(99, Number(values.get('quantity')) || 1)),
      screen:values.get('screen') || availableArtwork(selection)[0]};
  }
  function purchaseState(item) {
    const status = release(item), unit = status === 'preview' ? null : itemPrice(item);
    return {
      status, unit,
      disabled:unit === null || !['available','preorder'].includes(status),
      button:status === 'preorder' ? 'Request preorder' : status === 'available' ? 'Add to bag' : stateLabels[status],
      note:status === 'preview' ? 'This color is planned for a future release.' :
        status === 'preorder' ? 'The studio will confirm availability by email. No payment today.' :
        status === 'sold-out' ? 'This edition is sold out.' :
        status === 'study' ? (offer()?.holdNote(item.productid) || 'This design is held for further sampling.') : ''
    };
  }
  function corsageHref(style, finish) {
    return '/digital-corsage/?' + new URLSearchParams({style, finish}) + '#customize';
  }
  function updateOffer(form) {
    syncArtwork(form);
    const item = formItem(form), state = purchaseState(item), {status, unit} = state;
    const inBag = status === 'available' ? editionQuantity(bag(), item) : 0;
    const remaining = offer().saleLimit(item.productid, item.variant, item.bundle) - inBag;
    const exceedsStock = (status === 'available' || status === 'preorder') && item.quantity > remaining;
    form.dataset.release = status;
    const giftField = form.querySelector('[data-included-twist]');
    if (giftField) {
      giftField.hidden = !isKit(item);
      if (!giftField.hidden) {
        const edition = offer().launch.variants.find(v => v.name === item.variant);
        const preview = giftField.querySelector('img');
        if (edition && preview) {
          preview.src = edition.image;
          preview.alt = 'Twist in ' + edition.name;
        }
      }
    }
    const corsageLink = form.querySelector('[data-personalize-corsage]');
    if (corsageLink) corsageLink.href = corsageHref(item.productid, item.variant);
    const setLink = form.querySelector('[data-buy-set]');
    if (setLink && offer().setShells.includes(item.productid)) {
      setLink.href = launchHref(item.variant);
    }
    const total = form.querySelector('[data-offer-total]');
    total.textContent = unit === null ? 'Price pending' : dollars(unit * item.quantity);
    form.querySelector('[data-offer-status]').textContent = offer().launchFinishInStock(item.productid, item.variant, item.bundle) ? 'In stock' : stateLabels[status];
    form.querySelector('[data-offer-basis]').textContent = unit === null ? '' : item.quantity > 1 ? `${item.quantity} × ${dollars(unit)} USD` : 'USD';
    const note = form.querySelector('.bc-offer-note');
    const button = form.querySelector('.bc-add-button');
    button.disabled = state.disabled || exceedsStock;
    button.textContent = exceedsStock ? (remaining > 0 ? 'Choose fewer pieces' : 'Bag limit reached') : state.button;
    note.textContent = exceedsStock ? (remaining > 0 ? 'You can add up to ' + remaining + ' more of this edition.' : 'Your bag already contains the available quantity of this edition.') : state.note;
    if (exceedsStock && inBag) {
      const link = document.createElement('a');
      link.href = '#/bag';
      link.textContent = 'View bag';
      note.append(' ', link);
    }
    form.querySelectorAll('[data-action="variant"]').forEach(choice => {
      const option = selectionFor(form.dataset.product, choice.dataset.name, form.querySelector('[name="twist"]')?.value);
      const state = release(option);
      const stock = offer().launchFinishInStock(option.productid, option.variant, option.bundle) ? 'In stock' : stateLabels[state];
      const visibleStock = choice.querySelector('[data-finish-status]');
      if (visibleStock) visibleStock.textContent = stock;
      const label = choice.dataset.name + ' · ' + stock;
      choice.setAttribute('aria-label', label);
      choice.title = label;
      choice.dataset.release = state;
    });
  }
  function renderShop(queryString) {
    const raw = cleanQuery(queryString);
    const params = new URLSearchParams(raw);
    const selectedFamily = params.get('family') === 'Button' ? 'Button' : 'All';
    const selectedCat = params.get('category') || 'All';
    const selectedPattern = canonicalPattern(params.get('pattern') || 'All');
    const search = params.get('q') || '';
    const sort = params.get('sort') || 'Featured';
    let products = all().filter(p => (selectedCat === 'All' || cat(p.category).toLowerCase() === selectedCat.toLowerCase()) && (selectedPattern === 'All' || patternList(p).some(s => String(s).toLowerCase() === selectedPattern.toLowerCase())) && (!search || [p.name,p.category,p.description,...variants(p).map(v=>v.name),...patternList(p)].join(' ').toLowerCase().includes(search.toLowerCase())));
    if (sort === 'Featured' && selectedCat.toLowerCase() === 'shells') {
      products.sort((a, b) => Number(b.id === 'twist') - Number(a.id === 'twist'));
    }
    if (sort === 'Featured' && selectedFamily === 'All' && selectedCat === 'All') { const featured=['twist','P01','P13','P15','P26','P23','P05-ticket']; products.sort((a,b)=>(featured.includes(a.id)?featured.indexOf(a.id):99)-(featured.includes(b.id)?featured.indexOf(b.id):99)); }
    if (sort === 'A–Z') products.sort((a,b) => a.name.localeCompare(b.name));
    if (sort === 'Z–A') products.sort((a,b) => b.name.localeCompare(a.name));
    const patterns = [...new Set(all().flatMap(patternList).filter(Boolean))].sort();
    return window.SugarWardrobe.archive({
      edition: params.get('finish') || search,
      products, categories, selectedCat, selectedFamily, patterns, selectedPattern, search, sort,
      href: changes => shopHref(changes, raw)
    });
  }
  function renderSaved() {
    const pieces = favourites().map(get).filter(Boolean);
    return `<div class="bc-commerce bc-saved"><header class="bc-saved-heading"><h1>Saved pieces</h1><p>${pieces.length ? pieces.length + (pieces.length === 1 ? ' piece' : ' pieces') + ' saved in this browser.' : 'Use the heart on a piece to keep it here while you explore the wardrobe.'}</p><a class="bc-inline-link" href="#/shop?view=archive">Shop the wardrobe</a></header>
      ${pieces.length ? `<section class="bc-grid" aria-label="Your saved pieces">${pieces.map(card).join('')}</section>` : ''}</div>`;
  }
  function renderDetails(details) {
    if (Array.isArray(details)) return `<ul>${details.map(d=>`<li>${esc(typeof d === 'string' ? d : d.name || d.value || '')}</li>`).join('')}</ul>`;
    if (details && typeof details === 'object') return `<dl>${Object.entries(details).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(Array.isArray(v)?v.join(', '):v)}</dd></div>`).join('')}</dl>`;
    return `<p>${esc(details || 'Designed around sugarAT Button. Final materials, fit and product specifications will be confirmed before launch.')}</p>`;
  }
  const seriesSlugs = { Belts:'belts', Chokers:'chokers', Necklaces:'necklaces', Corsages:'corsages', Ties:'ties' };
  const styleNotes = {
    twist:'Seat the Button inside the round opening. Turn the little eyelet to the top when you want the shell to hang from a cord.',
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
    Shells:['twist','P21','P22','P10','P28','P04','P03'],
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
      if(archivedShell(next.id) || used.has(String(next.id)) || seenImages.has(next.image) || (byCategory[category]||0)>=2)continue;
      result.push(next);used.add(String(next.id));seenImages.add(next.image);byCategory[category]=(byCategory[category]||0)+1;
      if(result.length===2)break;
    }
    return result;
  }
  function renderProduct(id, queryString = '') {
    let decodedId;try { decodedId=decodeURIComponent(String(id || '')); } catch (_) { decodedId=''; } const p = get(decodedId);
    if (!p) return `<section class="bc-commerce bc-empty"><h1>Let’s find your style.</h1><p>This design isn’t in the current edit.</p><a class="bc-button" href="#/shop">Explore the collection</a></section>`;
    if (p.id === offer().launch.id) {
      const gift = new URLSearchParams(queryString).get('finish') || '';
      return renderProduct(offer().core.id, new URLSearchParams({finish:offer().core.variants[0].name, twist:gift}));
    }
    const core = isCore(p), choices = variants(p);
    const requested = new URLSearchParams(queryString).get('finish');
    const requestedFinish = choices.find(edition => edition.name === requested)?.name;
    const first = choices.find(v => v.name === (requestedFinish || productDrafts.get(p.id)?.variant)) || choices[0];
    const giftName = new URLSearchParams(queryString).get('twist') || productDrafts.get(p.id)?.twist;
    const gift = core ? offer().launch.variants.find(v => v.name === giftName) || offer().launch.variants[0] : null;
    const selection = selectionFor(p.id, first.name, gift?.name);
    const artOptions = core ? availableArtwork(selection) : [];
    const initial = purchaseState(selection);
    const views = Array.isArray(p.gallery) ? p.gallery : [];
    const extraViews = new Map(views.filter(view => view && typeof view === 'object').map(view => [view.image, view]));
    const gallery = [...new Set([p.image, ...views.map(view => typeof view === 'string' ? view : view.image), ...(core ? [] : choices.map(v => v.image))].filter(Boolean))];
    const more = core ? ['twist'].map(get).filter(Boolean) : recommendations(p), seriesSlug=seriesSlugs[cat(p.category)];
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
      <nav class="bc-breadcrumb" aria-label="Breadcrumb"><a href="#/shop">Shop</a><span>/</span><a href="${core ? '#/button' : shopHref({category:cat(p.category)})}">${esc(cat(p.category))}</a><span>/</span><span>${esc(p.name)}</span></nav>
      <section class="bc-pdp">
        <div class="bc-gallery"><div class="bc-main-photo">${image(first.image || p.image, first.alt || p.name + ' in ' + first.name, 'bc-main-image', false)}${favoriteControl(p)}</div>
          ${gallery.length > 1 ? `<div class="bc-thumbnails" aria-label="Product views">${gallery.map((src,i)=>`<button type="button" class="${src === first.image ? 'is-active' : ''}" data-action="thumbnail" data-name="${esc(editionFor(src)?.name || '')}" data-image="${esc(src)}" data-alt="${esc(altFor(src, i))}" aria-label="View ${esc(viewLabel(src,i))}" aria-pressed="${src === first.image}">${image(src,'')}</button>`).join('')}</div>` : ''}
        </div>
        <div class="bc-product-info"><p class="bc-kicker">${p.id === 'twist' ? 'Studio Shells' : esc(cat(p.category))}</p><h1>${esc(p.name)}</h1><p class="bc-description">${esc(p.description)}</p>${!core && p.story && p.story !== p.description ? `<p class="bc-product-story">${esc(p.story)}</p>` : ''}
          <form class="bc-product-form" data-form="product" data-product="${esc(p.id)}" data-variant="${esc(first.name)}"${requestedFinish ? ' data-requested-finish="' + esc(requestedFinish) + '"' : ''}>
            <fieldset class="bc-variant-field"><legend>${core ? 'Finish' : cat(p.category) === 'Shells' ? 'Color' : 'Edition'} <span data-variant-label>${esc(first.name)}</span></legend>
              <div class="bc-variant-options">${choices.map(v=>`<button type="button" class="bc-variant-option ${v===first?'is-active':''}" style="${swatchStyle(v)}" data-action="variant" data-name="${esc(v.name)}" data-image="${esc(v.image||p.image)}" data-alt="${esc(v.alt || p.name + ' in ' + v.name)}" aria-label="${esc(v.name)}" title="${esc(v.name)}" aria-pressed="${v===first}"><span></span>${core ? `<strong>${esc(v.name)}</strong><small data-finish-status>${v.preview ? 'Future finish' : 'First release'}</small>` : ''}</button>`).join('')}</div>
            </fieldset>
            ${core ? `<fieldset data-included-twist ${isKit(selection) ? '' : 'hidden'}><legend>Included Twist Shell</legend>
              <div class="bc-piece-includes"><img width="88" height="88" src="${esc(gift.image)}" alt="Twist in ${esc(gift.name)}">
                <label class="bc-select-label"><span>Shell color</span><select name="twist">${offer().launch.variants.map(v => `<option value="${esc(v.name)}" ${v.name === gift.name ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>
              </div><p class="bc-small-note">Your ${dollars(offer().core.price)} Button includes one Twist. The Shell is ${dollars(offer().price('twist', ACCESSORY))} separately.</p>
            </fieldset><fieldset class="bc-screen-field"><legend>Screen artwork</legend>
              <div class="bc-screen-options">${screenLooks.map(look=>`<label ${artOptions.includes(look.id) ? '' : 'hidden'}><input type="radio" name="screen" value="${look.id}" ${look.id===artOptions[0]?'checked':''}>${screen(look.id)}<span>${look.name}</span></label>`).join('')}</div>
              <p class="bc-small-note">Choose a starting look for your screen.</p><a class="bc-inline-link" href="#/studio?device=button">Try your own artwork in Studio</a>
            </fieldset>` : `<p class="bc-piece-includes">${offer().setShells.includes(p.id) ? 'One Twist Shell. The Button is sold separately. <a data-buy-set href="'+esc(launchHref(first.name))+'">Get this Twist included with a '+dollars(offer().core.price)+' Button</a>.' : 'Accessory only. The <a href="'+esc(window.SugarCoreProduct.href)+'">Moon Silver Button</a> is sold separately.'}</p>`}
            ${p.id === 'twist' ? `<a class="bc-inline-link" href="${customCorsage}">Commission a hand-sewn Digital Corsage</a>` : ''}
            ${p.category === 'Corsages' && offer().has(p.id) && !offer().holdNote(p.id) ? `<a class="bc-inline-link" data-personalize-corsage href="${esc(corsageHref(p.id, first.name))}">Personalize this corsage</a>` : ''}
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
      <nav class="bc-continuation" aria-label="Related pieces"><h2>${core ? 'Pair with a Shell' : 'Elsewhere in the wardrobe'}</h2>
        ${more.map(next => '<a class="bc-next-piece" href="#/product/' + encodeURIComponent(next.id) + '">' + esc(next.name) + '<small>' + esc(cat(next.category)) + '</small></a>').join('')}
        <a class="bc-inline-link" href="#/shop?view=archive">All pieces</a></nav></div>`;
  }
  function renderBagItem(item, index, items) {
    const p = get(item.productid), name = p?.name || item.productid;
    const variant = p && variants(p).find(v => v.name === item.variant);
    const src = variant?.image || p?.image;
    const href = isKit(item) ? launchHref(item.variant) : '#/product/' + encodeURIComponent(item.productid) + '?finish=' + encodeURIComponent(item.variant);
    const reserve = reserveLink(item);
    const unit = itemPrice(item), status = release(item);
    const issue = bagEditionIssue(item, items);
    const limit = offer().saleLimit(item.productid, item.variant, item.bundle);
    const limitReached = item.quantity >= 99 || (status === 'available' && editionQuantity(items, item) >= limit) ||
      (status === 'preorder' && item.quantity >= limit);
    const look = screenLooks.find(s => s.id === item.screen) || screenLooks[0];
    return `<article class="bc-bag-item">
      <a class="bc-bag-image" aria-label="View ${esc(name)}" href="${href}">${src ? image(src,name) : ''}</a>
      <div class="bc-bag-item-copy"><p class="bc-kicker">${esc(p ? cat(p.category) : 'Saved selection')}</p><h2><a href="${href}">${esc(name)}</a></h2>
        <p>${isKit(item) ? 'Moon Silver Button · ' + esc(item.variant) + ' Twist included' : esc(item.variant) + ' · ' + esc(item.bundle)}</p><p class="bc-bag-release">${esc(stateLabels[status])}</p>
        ${issue ? `<p class="bc-small-note bc-bag-issue">${esc(issue)}</p>` : ''}
        ${unit !== null ? `<p class="bc-line-price">${dollars(unit * item.quantity)} <small>${dollars(unit)} each</small></p>` : '<p class="bc-small-note">Price pending</p>'}
        ${item.bundle === ACCESSORY ? '' : `<p class="bc-screen-summary">${screen(look.id)}<span>${esc(look.label)}</span></p>`}
        ${reserve ? `<a class="bc-inline-link bc-bag-reserve" href="${esc(reserve)}">Reserve this edition</a>` : ''}
        <div class="bc-bag-item-actions"><div class="bc-stepper" aria-label="Quantity"><button type="button" data-action="quantity" data-index="${index}" data-delta="-1" aria-label="Decrease ${esc(name)} quantity">−</button><span>${item.quantity}</span><button type="button" data-action="quantity" data-index="${index}" data-delta="1" aria-label="Increase ${esc(name)} quantity" ${limitReached ? 'disabled' : ''}>+</button></div><button type="button" class="bc-remove" data-action="remove" data-index="${index}">Remove</button></div>
      </div></article>`;
  }
  function renderBag() {
    const items = bag();
    const priced = items.filter(item => itemPrice(item) !== null);
    const total = priced.reduce((sum, item) => sum + itemPrice(item) * item.quantity, 0);
    const ready = items.filter(item => release(item) === 'available' && itemPrice(item) !== null);
    const needsEdit = ready.some(item => bagEditionIssue(item, items));
    if (!items.length) return `<section class="bc-commerce bc-empty bc-empty-bag"><p class="bc-kicker">Wardrobe</p><h1>Your bag</h1><p>Keep a Button and its accessories together here.</p>${bagStorageNote()}<a class="bc-button" href="#/shop?view=archive">Browse the wardrobe</a></section>`;
    return `<div class="bc-commerce bc-bag-page"><div class="bc-bag-heading"><div><p class="bc-kicker">Wardrobe</p><h1>Your bag</h1></div><a href="#/shop">Keep exploring</a></div>
      <div class="bc-bag-layout"><section class="bc-bag-items" aria-label="Bag items">${items.map(renderBagItem).join('')}</section>
      <aside class="bc-bag-summary"><h2>Your selection</h2>${bagStorageNote()}<p>${count(items)} ${count(items) === 1 ? 'piece' : 'pieces'}.</p>
        ${priced.length ? `<div class="bc-estimate"><span>Selection subtotal</span><strong>${dollars(total)}</strong></div><p class="bc-small-note">USD. Shipping and any applicable tax are calculated separately.${priced.length < items.length ? ' Pieces with pending prices are excluded.' : ''}</p>` : ''}
        ${needsEdit ? '<p class="bc-checkout-note">Review the marked selections above before checkout.</p>' : ready.length === items.length ? '<a class="bc-button ba-bag-checkout" href="#/checkout">Review checkout</a>' :
          `<p class="bc-checkout-note">${ready.length ? 'Remove the pieces marked preorder, sold out or design study to check out with the available pieces.' : 'Checkout opens for pieces marked available.'}</p>`}
        <button type="button" class="bc-button ba-bag-save" data-action="download-selection">Download selection</button><div class="bc-inline-status" role="status" aria-live="polite"></div>
      </aside></div></div>`;
  }
  function downloadSelection() {
    const items = bag();
    const payload = {brand:'sugarAT', type:'Product selection', savedAt:new Date().toISOString(), currency:'USD', items:items.map(item => {
      const unit = itemPrice(item);
      return {productId:item.productid, name:get(item.productid)?.name || item.productid, variant:item.variant, itemType:item.bundle,
        ...(isKit(item) ? {buttonFinish:'Moon Silver', includedShell:'Twist', shellColor:item.variant} : {}),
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
          const [route, query] = location.hash.split('?');
          const params = new URLSearchParams(query);
          params.set('finish', button.dataset.name);
          history.replaceState(history.state, '', route + '?' + params.toString());
          form.dataset.requestedFinish = button.dataset.name;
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
        const items = bag(), index = Number(button.dataset.index), item = items[index];
        if (!item) return;
        if (action === 'remove') items.splice(index, 1);
        else {
          const delta = Number(button.dataset.delta);
          const limit = offer().saleLimit(item.productid, item.variant, item.bundle);
          if (delta > 0 && release(item) === 'available' && editionQuantity(items, item) >= limit) return;
          item.quantity = Math.min(99, item.quantity + delta);
          if (item.quantity <= 0) items.splice(index, 1);
        }
        saveBag(items);
        container.innerHTML = renderBag();
        init(container);
        const nextIndex = Math.min(index, items.length - 1);
        const group = container.querySelectorAll('.bc-bag-item')[nextIndex];
        const selector = action === 'quantity' ? '[data-delta="' + button.dataset.delta + '"]:not(:disabled)' : '[data-action="remove"]';
        const next = group?.querySelector(selector) || group?.querySelector('[data-delta="-1"]') || container.querySelector('.bc-empty-bag a');
        next?.focus({preventScroll:true});
        window.BineuTypography?.refresh(container);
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
        event.preventDefault();const values=Object.fromEntries(new FormData(form));location.hash=shopHref(values);
      }
      if(form.dataset.form==='product'){
        event.preventDefault();
        rememberDraft(form);
        const next = formItem(form), state = purchaseState(next);
        updateOffer(form);
        if (state.disabled || next.quantity > offer().saleLimit(next.productid, next.variant, next.bundle)) return;
        const reservation = reserveLink(next);
        if (reservation) { location.hash = reservation; return; }
        if (state.status !== 'available') return;
        const items = bag();
        const alreadyInBag = editionQuantity(items, next);
        if (alreadyInBag + next.quantity > offer().saleLimit(next.productid, next.variant, next.bundle)) {
          form.querySelector('.bc-inline-status').textContent = 'This quantity exceeds the available stock for the edition. Choose fewer or review your bag.';
          return;
        }
        const match = items.find(item => ['productid','variant','bundle','screen'].every(key => item[key] === next[key]));
        if (match) match.quantity = Math.min(99, match.quantity + next.quantity);
        else items.push(next);
        const persisted = saveBag(items);
        updateOffer(form);
        form.querySelector('.bc-inline-status').innerHTML = (persisted ? 'Added to your bag. ' : 'Saved to this bag for this visit only. ') + '<a href="#/bag">View bag</a>';

      }
    },opts);
    container.addEventListener('change',event=>{
      if(event.target.matches('[data-auto-filter]'))event.target.closest('form').requestSubmit();
      const productForm=event.target.closest('[data-form="product"]');
      if(productForm){
        if (event.target.name === 'twist') {
          const query = new URLSearchParams({finish:productForm.dataset.variant, twist:event.target.value});
          history.replaceState(history.state, '', '#/product/' + offer().core.id + '?' + query);
        }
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
  window.BineuCommerce = { addButtonSet, renderShop, renderProduct, renderSaved, renderBag, init, getMigrationNote:migrationNote, getBagCount: () => count(bag()), getBagItems: () => bag(), getCheckoutItems: () => { const items = bag(); return items.filter(item => release(item) === 'available' && itemPrice(item) !== null && !bagEditionIssue(item, items)); }, removePurchasedItems, hasRemovedOrder };
})();
